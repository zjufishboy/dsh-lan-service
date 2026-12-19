/**
 * Host half of dsh-lan-service.
 *
 * DSH keeps listening on its single local origin. This plugin can expose that
 * origin through (a) a LAN gateway with an automatic button page and (b) a
 * managed frpc tunnel whose public entry requires a manually submitted DSH
 * sign-in token. Both gateways preserve the browser's Host header and rely on
 * DSH's own authentication after a narrowly scoped `webserver/authorize`
 * admission for exactly the active authorities.
 */
import type { Context, Volatile } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { createHash } from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { LanGateway, normalizePublicHost } from './gateway.ts'
import { RemoteAccessLog } from './audit.ts'
import { FrpcManager } from './frpc.ts'
import { languageFromAcceptLanguage, renderPortalPage } from './portal.ts'
import { renderRemotePortalPage } from './remote-portal.ts'
import { buildLanUrl, chooseLanAddress, isLoopbackHostname, listLanAddresses } from './network.ts'
import { isLanHostAllowed, isSafeGatewayRequest, readHeader } from './trust.ts'
import type {
  ConfigEditorLike,
  ConnectionTrustRequest,
  HostServices,
  WebAdmission,
  WebAuthPolicy,
  WebAuthRequest,
  WebEntryUrl,
} from './contracts.ts'
import {
  API_CONFIG_PATH,
  API_LOGS_CLEAR_PATH,
  API_LOGS_PATH,
  API_STATE_PATH,
  DEFAULT_PORT,
  ENTRY_PATH,
  FRP_CREDENTIAL_KEY,
  REMOTE_ENTRY_PATH,
} from '../shared/constants.ts'
import type {
  LanApiError,
  LanServiceError,
  LanServiceState,
  LanViewerScope,
  RemoteAccessLogsState,
  RemoteServiceState,
} from '../shared/types.ts'

export const name = 'lan-service'
export const inject = ['webServer', 'connection', 'connection.authentication', 'credentials'] as const

/** Validated live configuration. Every field is read through `.get()` when it is used. */
export interface Config {
  /** Whether the LAN-facing listener and portal are active. */
  enabled: Volatile<boolean>
  /** TCP port for the local gateway (default 3081). */
  port: Volatile<number>
  /** Preferred LAN IPv4 address; empty selects the automatic primary address. */
  address: Volatile<string>
  /** Whether FRP remote access is active (starts the local frpc process). */
  remoteEnabled: Volatile<boolean>
  remoteServerAddr: Volatile<string>
  remoteServerPort: Volatile<number>
  /** Public HTTPS origin of the FRP gateway, e.g. https://dsh.example.com. */
  remotePublicUrl: Volatile<string>
  /** Optional override for the frpc executable; empty uses DSH_HOME/lan-service/frpc/frpc. */
  remoteFrpcPath: Volatile<string>
}

export const Config = Schema.object({
  enabled: Schema.boolean().default(false).volatile().description('Enable LAN access to this DSH Web service.'),
  port: Schema.natural().min(1).max(65535).default(DEFAULT_PORT).volatile().description('TCP port of the local gateway.'),
  address: Schema.string().default('').volatile().description('Preferred LAN IPv4 address; empty selects automatically.'),
  remoteEnabled: Schema.boolean().default(false).volatile().description('Enable FRP remote access and start local frpc.'),
  remoteServerAddr: Schema.string().default('').volatile().description('Hostname or IP of the frps server.'),
  remoteServerPort: Schema.natural().min(1).max(65535).default(7000).volatile().description('Control port of the frps server.'),
  remotePublicUrl: Schema.string().default('').volatile().description('Public HTTPS URL served by Nginx/frps, without a path.'),
  remoteFrpcPath: Schema.string().default('').volatile().description('Optional frpc executable path override.'),
})

const PORTAL_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
} as const

interface CredentialsLike {
  readRecord(key: string): Promise<unknown>
  modifyRecord(key: string, mutate: (current: unknown) => Promise<unknown> | unknown): Promise<unknown>
  deleteRecord(key: string): Promise<void>
}

interface ResolvedRemote {
  readonly serverAddr: string
  readonly serverPort: number
  readonly publicUrl: string
  readonly publicHost: string
  readonly publicHostname: string
  readonly entryUrl: string
  readonly frpcPath: string
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

function apiError(status: number, code: string, message: string): Response {
  const body: LanApiError = { error: { code, message } }
  return jsonResponse(body, status)
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function tokenFromRecord(record: unknown): string | null {
  if (!isRecord(record) || !isRecord(record.payload)) return null
  const token = record.payload.token
  return typeof token === 'string' && token.trim() !== '' ? token.trim() : null
}

function hostnameFromHostHeader(hostHeader: string): string | null {
  try {
    return new URL(`http://${hostHeader}`).hostname.toLowerCase().replace(/^\[|\]$/gu, '')
  } catch {
    return null
  }
}

/**
 * Read the Host half of the plugin.
 * @param ctx - plugin context with `webServer`, `connection`, and `credentials` injected.
 * @param config - validated volatile configuration.
 */
export async function apply(ctx: Context, config: Config): Promise<void> {
  const services = ctx as unknown as HostServices
  const dataDir = path.join(process.env.DSH_HOME?.trim() || path.join(os.homedir(), '.dsh'), 'lan-service')
  const defaultFrpcPath = path.join(dataDir, 'frpc', process.platform === 'win32' ? 'frpc.exe' : 'frpc')
  const audit = new RemoteAccessLog(path.join(dataDir, 'access-log.jsonl'))
  const frpc = new FrpcManager(dataDir)
  let gateway: LanGateway | undefined
  let activeGatewayKey: string | undefined
  let activeLanAddress: string | null = null
  let activeGatewayPort: number | null = null
  let activeRemoteHost: string | null = null
  let frpcKey: string | null = null
  let lastError: LanServiceError | null = null
  let lastRemoteError: LanServiceError | null = null
  let currentToken: string | null = null
  let disposed = false
  let reconcileChain: Promise<void> = Promise.resolve()

  function credentialService(): CredentialsLike | undefined {
    return ctx.get('credentials') as CredentialsLike | undefined
  }

  async function loadStoredToken(): Promise<string | null> {
    const credentials = credentialService()
    if (credentials === undefined) return null
    try {
      return tokenFromRecord(await credentials.readRecord(FRP_CREDENTIAL_KEY))
    } catch (error) {
      ctx.logger.warn('lan-service: could not read the FRP token credential', error)
      return null
    }
  }

  async function storeToken(token: string | null): Promise<void> {
    const credentials = credentialService()
    if (credentials === undefined) throw new Error('The credentials service is unavailable in this profile.')
    if (token === null) await credentials.deleteRecord(FRP_CREDENTIAL_KEY)
    else await credentials.modifyRecord(FRP_CREDENTIAL_KEY, async () => ({ kind: 'grant', payload: { token } }))
    currentToken = token
  }

  function readLaunchToken(): string | null {
    try {
      // webApp is optional for this plugin, so read it through ctx.get() rather
      // than as a statically injected service property.
      const webApp = ctx.get('webApp') as { getAdvertisedUrl?: () => string } | undefined
      const base = webApp?.getAdvertisedUrl?.() ?? services.webServer.getOrigin()
      const entries: WebEntryUrl[] = []
      ctx.emit(services.webServer, 'webserver/entry-url', base, entries)
      const root = new URL(base)
      const entry = entries.find((candidate) => {
        try {
          const url = new URL(candidate.url)
          return url.origin === root.origin
            && url.pathname === root.pathname
            && url.searchParams.getAll('token').length === 1
            && Boolean(url.searchParams.get('token'))
        } catch {
          return false
        }
      })
      return entry === undefined ? null : new URL(entry.url).searchParams.get('token')
    } catch (error) {
      ctx.logger.warn('lan-service: could not read the DSH launch token from webserver/entry-url', error)
      return null
    }
  }

  function editable(): { editor: ConfigEditorLike; entry: unknown } | null {
    const editor = ctx.get('configEditor') as ConfigEditorLike | undefined
    const entry = (ctx.fiber as unknown as { entry?: unknown }).entry
    if (editor === undefined || entry === undefined || !editor.entries().includes(entry)) return null
    return { editor, entry }
  }

  function validPublicUrl(raw: string): URL | null {
    const trimmed = raw.trim()
    if (trimmed === '') return null
    try {
      const url = new URL(trimmed)
      if (url.protocol !== 'https:' || url.username !== '' || url.password !== ''
        || url.pathname !== '/' || url.search !== '' || url.hash !== '' || url.hostname === '') return null
      return url
    } catch {
      return null
    }
  }

  function resolveRemote(): { ok: true; value: ResolvedRemote } | { ok: false; error: LanServiceError } {
    const serverAddr = config.remoteServerAddr.get().trim()
    const serverPort = Number(config.remoteServerPort.get())
    const rawUrl = config.remotePublicUrl.get().trim()
    if (serverAddr === '') return { ok: false, error: { code: 'remote-config-incomplete', detail: 'FRP server address is not configured.' } }
    if (!Number.isInteger(serverPort) || serverPort < 1 || serverPort > 65535) {
      return { ok: false, error: { code: 'remote-config-incomplete', detail: 'FRP server port must be an integer from 1 through 65535.' } }
    }
    const url = validPublicUrl(rawUrl)
    if (url === null) return { ok: false, error: { code: 'remote-public-url-invalid', detail: 'Public URL must be an https:// origin with no path or query.' } }
    if (currentToken === null) return { ok: false, error: { code: 'remote-token-missing' } }
    const frpcPath = config.remoteFrpcPath.get().trim() || defaultFrpcPath
    return {
      ok: true,
      value: {
        serverAddr,
        serverPort,
        publicUrl: url.origin,
        publicHost: url.host.toLowerCase(),
        publicHostname: url.hostname.toLowerCase(),
        entryUrl: `${url.origin}${REMOTE_ENTRY_PATH}`,
        frpcPath,
      },
    }
  }

  function viewerScopeForRequest(request: Request): LanViewerScope {
    const hostHeader = request.headers.get('host') ?? ''
    const hostname = hostnameFromHostHeader(hostHeader)
    if (hostname !== null && isLoopbackHostname(hostname)) return 'local'
    if (activeLanAddress !== null && activeGatewayPort !== null
      && isLanHostAllowed(hostHeader, activeLanAddress, activeGatewayPort, false)) return 'lan'
    const savedUrl = validPublicUrl(config.remotePublicUrl.get())
    if (savedUrl !== null && normalizePublicHost(hostHeader) === normalizePublicHost(savedUrl.host)) return 'remote'
    if (activeRemoteHost !== null && normalizePublicHost(hostHeader) === normalizePublicHost(activeRemoteHost)) return 'remote'
    return 'remote'
  }

  function buildRemoteState(): RemoteServiceState {
    const enabled = Boolean(config.remoteEnabled.get())
    const resolved = resolveRemote()
    const status = frpc.status()
    let error: LanServiceError | null = null
    let phase: RemoteServiceState['phase'] = 'off'
    if (enabled) {
      error = status.connected ? null : lastRemoteError ?? status.error
      if (status.connected) phase = 'connected'
      else if (status.running) phase = 'starting'
      else if (error !== null) phase = 'error'
      else phase = 'starting'
    }
    return {
      enabled,
      running: status.running,
      connected: status.connected && enabled,
      phase,
      writable: editable() !== null,
      serverAddr: config.remoteServerAddr.get().trim(),
      serverPort: Number(config.remoteServerPort.get()),
      publicUrl: config.remotePublicUrl.get().trim(),
      frpcPath: config.remoteFrpcPath.get().trim() || defaultFrpcPath,
      hasToken: currentToken !== null,
      entryUrl: resolved.ok ? resolved.value.entryUrl : null,
      error,
      lastLog: status.lastLog,
      pid: status.pid,
    }
  }

  function buildState(viewer: LanViewerScope): LanServiceState {
    const enabled = Boolean(config.enabled.get())
    const port = Number(config.port.get())
    const addresses = listLanAddresses()
    const address = chooseLanAddress(addresses, config.address.get() ?? '')
    const listening = gateway?.listening === true
    let entryUrl: string | null = null
    let appUrl: string | null = null
    if (listening && activeLanAddress !== null && activeGatewayPort !== null) {
      entryUrl = buildLanUrl(activeLanAddress, activeGatewayPort, ENTRY_PATH)
      appUrl = buildLanUrl(activeLanAddress, activeGatewayPort, '/')
    }
    return {
      enabled,
      running: entryUrl !== null,
      writable: editable() !== null,
      port,
      address,
      addresses,
      entryUrl,
      appUrl,
      error: lastError,
      viewer,
      logsViewable: viewer !== 'remote',
      remote: buildRemoteState(),
    }
  }

  async function stopGateway(): Promise<void> {
    const current = gateway
    gateway = undefined
    activeGatewayKey = undefined
    activeLanAddress = null
    activeGatewayPort = null
    activeRemoteHost = null
    if (current === undefined) return
    try {
      await current.close()
    } catch (error) {
      ctx.logger.warn('lan-service: could not close the gateway cleanly', error)
    }
  }

  async function stopFrpc(): Promise<void> {
    frpcKey = null
    try { await frpc.stop() } catch (error) { ctx.logger.warn('lan-service: could not stop frpc cleanly', error) }
  }

  async function applyDesired(): Promise<void> {
    if (disposed) return
    const addresses = listLanAddresses()
    const lanAddress = chooseLanAddress(addresses, config.address.get() ?? '')
    const port = Number(config.port.get())
    const lanEnabled = Boolean(config.enabled.get())
    const remoteEnabled = Boolean(config.remoteEnabled.get())
    let target: URL | null = null
    let upstreamProblem: LanServiceError | null = null
    try {
      target = new URL(services.webServer.getOrigin())
      if (target.protocol !== 'http:') {
        upstreamProblem = {
          code: 'unsupported-upstream-tls',
          detail: 'The gateway currently requires DSH to listen over plain HTTP; HTTPS listener cookies cannot be sent over the HTTP leg.',
        }
      }
    } catch (error) {
      upstreamProblem = { code: 'internal', detail: errorMessage(error) }
    }
    if (target !== null && target.protocol !== 'http:') target = null

    let portProblem: LanServiceError | null = null
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      portProblem = { code: 'invalid-config', detail: `port must be an integer from 1 through 65535 (got ${String(port)})` }
    }
    let lanProblem: LanServiceError | null = null
    if (lanEnabled) {
      lanProblem = upstreamProblem ?? portProblem ?? (lanAddress === null ? { code: 'no-lan-address' } : null)
    }
    let remote: ResolvedRemote | null = null
    let remoteProblem: LanServiceError | null = null
    if (remoteEnabled) {
      remoteProblem = upstreamProblem ?? portProblem
      if (remoteProblem === null) {
        const resolved = resolveRemote()
        if (resolved.ok) remote = resolved.value
        else remoteProblem = resolved.error
      }
    }

    const lanReady = lanEnabled && lanProblem === null && target !== null && lanAddress !== null
    const remoteReady = remoteEnabled && remoteProblem === null && remote !== null && target !== null
    lastError = lanEnabled ? lanProblem : null
    lastRemoteError = remoteEnabled ? remoteProblem : null

    if (!lanReady && !remoteReady) {
      await stopFrpc()
      await stopGateway()
      return
    }

    const gatewayTarget = target
    if (gatewayTarget === null) {
      await stopFrpc()
      await stopGateway()
      return
    }
    const remoteAuthority = remoteReady && remote !== null ? remote : null
    const bindHost = lanReady ? '0.0.0.0' : '127.0.0.1'
    const gatewayKey = JSON.stringify({
      port,
      bindHost,
      target: gatewayTarget.href,
      lan: lanReady ? lanAddress : null,
      remoteHost: remoteAuthority?.publicHost ?? null,
    })

    if (!(gateway !== undefined && activeGatewayKey === gatewayKey && gateway.listening)) {
      // frpc points at the local gateway, so stop it before rebuilding the gateway.
      await stopFrpc()
      await stopGateway()
      const lanAuthority = lanReady && lanAddress !== null ? { address: lanAddress, port } : null
      const candidate = new LanGateway(gatewayTarget, {
        isLanHostAllowed: host => lanAuthority !== null && isLanHostAllowed(host, lanAuthority.address, lanAuthority.port),
        remote: remoteAuthority === null ? undefined : {
          host: remoteAuthority.publicHost,
          renderPage: (request, error) => {
            const language = languageFromAcceptLanguage(readHeader(request.headers, 'accept-language'))
            return {
              statusCode: 200,
              body: renderRemotePortalPage({
                language,
                host: request.headers.host ?? remoteAuthority.publicHost,
                error: error ?? null,
              }),
              headers: PORTAL_HEADERS,
            }
          },
        },
        renderPortal: lanAuthority === null ? undefined : (request) => {
          const language = languageFromAcceptLanguage(readHeader(request.headers, 'accept-language'))
          const host = request.headers.host ?? `${lanAuthority.address}:${lanAuthority.port}`
          return {
            statusCode: 200,
            body: renderPortalPage({ token: readLaunchToken(), language, host }),
            headers: PORTAL_HEADERS,
          }
        },
        log: (message, error) => { ctx.logger.warn(`lan-service: ${message}`, error) },
        audit: entry => { audit.append(entry) },
      })
      try {
        await candidate.listen(port, bindHost)
        gateway = candidate
        activeGatewayKey = gatewayKey
        activeLanAddress = lanAuthority?.address ?? null
        activeGatewayPort = candidate.port
        activeRemoteHost = remoteAuthority?.publicHost ?? null
        if (lanAuthority !== null) {
          ctx.logger.info(`lan-service: LAN gateway listening at http://${lanAuthority.address}:${candidate.port}${ENTRY_PATH}`)
        }
        if (remoteAuthority !== null) {
          ctx.logger.info(`lan-service: FRP local gateway listening on 127.0.0.1:${candidate.port} for ${remoteAuthority.entryUrl}`)
        }
      } catch (error) {
        await candidate.close().catch(() => undefined)
        const listenError: LanServiceError = { code: 'listen-failed', detail: errorMessage(error) }
        if (lanEnabled) lastError = listenError
        if (remoteEnabled) lastRemoteError = listenError
        ctx.logger.warn(`lan-service: could not listen on port ${port}`, error)
        await stopFrpc()
        return
      }
    }

    if (!remoteReady || remote === null) {
      await stopFrpc()
      return
    }
    const token = currentToken
    if (token === null) {
      await stopFrpc()
      lastRemoteError = { code: 'remote-token-missing' }
      return
    }
    const localPort = activeGatewayPort ?? port
    const nextFrpcKey = JSON.stringify({
      serverAddr: remote.serverAddr,
      serverPort: remote.serverPort,
      publicHostname: remote.publicHostname,
      localPort,
      frpcPath: remote.frpcPath,
      tokenHash: createHash('sha256').update(token).digest('hex'),
    })
    if (frpcKey === nextFrpcKey) {
      const status = frpc.status()
      if (status.connected) {
        lastRemoteError = null
        return
      }
      if (status.running && status.error === null) return
    }
    await stopFrpc()
    frpcKey = nextFrpcKey
    await frpc.start({
      binaryPath: remote.frpcPath,
      serverAddr: remote.serverAddr,
      serverPort: remote.serverPort,
      publicHostname: remote.publicHostname,
      localPort,
      token,
    })
    const status = frpc.status()
    if (status.connected) lastRemoteError = null
    else if (status.error !== null) lastRemoteError = status.error
  }

  function reconcile(): Promise<void> {
    const run = reconcileChain.then(async () => {
      try {
        await applyDesired()
      } catch (error) {
        lastError = { code: 'internal', detail: errorMessage(error) }
        ctx.logger.warn('lan-service: reconciliation failed', error)
      }
    })
    reconcileChain = run
    return run
  }

  async function handleConfig(request: Request): Promise<Response> {
    let raw: unknown
    try {
      raw = await request.json()
    } catch {
      return apiError(400, 'invalid_request', 'The request body must be JSON.')
    }
    if (!isRecord(raw)) return apiError(400, 'invalid_request', 'The request body must be a JSON object.')
    const patch: Record<string, unknown> = {}
    let tokenUpdate: string | null | undefined
    if ('enabled' in raw) {
      if (typeof raw.enabled !== 'boolean') return apiError(400, 'invalid_request', '`enabled` must be a boolean.')
      patch.enabled = raw.enabled
    }
    if ('address' in raw) {
      if (typeof raw.address !== 'string') return apiError(400, 'invalid_request', '`address` must be a string.')
      if (raw.address !== '' && !listLanAddresses().includes(raw.address)) {
        return apiError(400, 'invalid_address', '`address` is not a current non-loopback IPv4 address of this machine.')
      }
      patch.address = raw.address
    }
    if ('remoteEnabled' in raw) {
      if (typeof raw.remoteEnabled !== 'boolean') return apiError(400, 'invalid_request', '`remoteEnabled` must be a boolean.')
      patch.remoteEnabled = raw.remoteEnabled
    }
    if ('remoteServerAddr' in raw) {
      if (typeof raw.remoteServerAddr !== 'string') return apiError(400, 'invalid_request', '`remoteServerAddr` must be a string.')
      patch.remoteServerAddr = raw.remoteServerAddr.trim()
    }
    if ('remoteServerPort' in raw) {
      if (typeof raw.remoteServerPort !== 'number' || !Number.isInteger(raw.remoteServerPort)
        || raw.remoteServerPort < 1 || raw.remoteServerPort > 65535) {
        return apiError(400, 'invalid_request', '`remoteServerPort` must be an integer from 1 through 65535.')
      }
      patch.remoteServerPort = raw.remoteServerPort
    }
    if ('remotePublicUrl' in raw) {
      if (typeof raw.remotePublicUrl !== 'string') return apiError(400, 'invalid_request', '`remotePublicUrl` must be a string.')
      const trimmed = raw.remotePublicUrl.trim()
      if (trimmed !== '') {
        const url = validPublicUrl(trimmed)
        if (url === null) {
          return apiError(400, 'invalid_public_url', 'The public URL must be an https:// origin with no path or query.')
        }
        patch.remotePublicUrl = url.origin
      } else {
        patch.remotePublicUrl = ''
      }
    }
    if ('remoteFrpcPath' in raw) {
      if (typeof raw.remoteFrpcPath !== 'string') return apiError(400, 'invalid_request', '`remoteFrpcPath` must be a string.')
      patch.remoteFrpcPath = raw.remoteFrpcPath.trim()
    }
    if ('remoteToken' in raw) {
      if (raw.remoteToken === null) tokenUpdate = null
      else if (typeof raw.remoteToken === 'string') {
        const trimmed = raw.remoteToken.trim()
        if (trimmed !== '') {
          if (trimmed.length > 4096) return apiError(400, 'invalid_request', '`remoteToken` is too long.')
          tokenUpdate = trimmed
        }
      } else return apiError(400, 'invalid_request', '`remoteToken` must be a string or null.')
    }
    const hasConfigChange = Object.keys(patch).length > 0
    if (!hasConfigChange && tokenUpdate === undefined) {
      return apiError(400, 'invalid_request', 'Provide at least one setting to update.')
    }
    let target: { editor: ConfigEditorLike; entry: unknown } | null = null
    if (hasConfigChange) {
      target = editable()
      if (target === null) {
        return apiError(409, 'not_writable', 'The active profile is not editable, so this setting cannot be saved.')
      }
    }
    try {
      if (tokenUpdate !== undefined) await storeToken(tokenUpdate)
      if (target !== null && hasConfigChange) {
        await target.editor.edit(target.entry, current => ({ ...current, ...patch }))
      }
    } catch (error) {
      return apiError(500, 'save_failed', errorMessage(error))
    }
    await reconcile()
    return jsonResponse(buildState(viewerScopeForRequest(request)))
  }

  // Prepend: Connection registers its own authorize listener that checks only
  // its bind host and trustedHosts. Our LAN and public authorities are admitted
  // first while the gateway runs; credentials still go through DSH authentication.
  ctx.on('webserver/authorize', (request: WebAuthRequest, policy: WebAuthPolicy): WebAdmission | undefined => {
    if (gateway === undefined) return undefined
    const hostHeader = readHeader(request.headers, 'host')
    const kind = gateway.classifyAuthority(hostHeader)
    if (kind === null) return undefined
    try {
      const pathAndQuery = `${request.url.pathname}${request.url.search}`
      if (!isSafeGatewayRequest(
        request.headers,
        kind === 'remote' ? 'https' : 'http',
        kind,
        request.method,
        pathAndQuery,
      )) return { kind: 'deny', status: 403 }
      if (policy === 'anonymous') return { kind: 'allow' }
      const facts: ConnectionTrustRequest = {
        headers: request.headers,
        method: request.method,
        url: request.url.href,
        signal: request.signal,
        socket: request.socket,
      }
      const admission = services.connection.authentication.authenticate(facts)
      if ('rejection' in admission) return { kind: 'deny', status: admission.rejection }
      return { kind: 'allow', peer: admission.peer }
    } catch (error) {
      ctx.logger.warn('lan-service: authorization check failed', error)
      return { kind: 'deny', status: 503 }
    }
  }, { prepend: true })

  ctx.effect(() => services.connection.fetch.register({
    path: API_STATE_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: (request: Request) => jsonResponse(buildState(viewerScopeForRequest(request))),
  }), 'lan-service: state route')

  ctx.effect(() => services.connection.fetch.register({
    path: API_CONFIG_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleConfig,
  }), 'lan-service: config route')

  ctx.effect(() => services.connection.fetch.register({
    path: API_LOGS_PATH,
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: (request: Request): Response => {
      if (viewerScopeForRequest(request) === 'remote') {
        return apiError(403, 'logs_remote_forbidden', 'Login records can only be viewed on the local machine or over the LAN.')
      }
      const body: RemoteAccessLogsState = { viewable: true, entries: audit.list() }
      return jsonResponse(body)
    },
  }), 'lan-service: logs route')

  ctx.effect(() => services.connection.fetch.register({
    path: API_LOGS_CLEAR_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: (request: Request): Response => {
      if (viewerScopeForRequest(request) === 'remote') {
        return apiError(403, 'logs_remote_forbidden', 'Login records can only be viewed on the local machine or over the LAN.')
      }
      audit.clear()
      const body: RemoteAccessLogsState = { viewable: true, entries: [] }
      return jsonResponse(body)
    },
  }), 'lan-service: logs clear route')

  ctx.on('loader/volatile-update', () => {
    if (!disposed) void reconcile()
  })

  ctx.effect(() => {
    return async () => {
      disposed = true
      await reconcileChain
      await stopFrpc()
      await stopGateway()
    }
  }, 'lan-service: lifecycle')

  try {
    currentToken = await loadStoredToken()
  } catch (error) {
    ctx.logger.warn('lan-service: could not load the FRP token credential', error)
  }
  await reconcile()
}
