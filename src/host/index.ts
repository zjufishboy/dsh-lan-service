/**
 * Host half of the LAN service.
 *
 * DSH keeps its own listener on one loopback origin. This plugin adds a
 * second, LAN-facing HTTP listener that preserves the browser's Host header
 * and forwards HTTP, SSE and WebSocket traffic to that origin. A prepended
 * `webserver/authorize` listener admits exactly the LAN authority while the
 * gateway runs; credentials are still verified by DSH's own authentication
 * providers, and its ordinary browser-trust checks still apply.
 */
import type { Context, Volatile } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { LanGateway } from './gateway.ts'
import { languageFromAcceptLanguage, renderPortalPage } from './portal.ts'
import { buildLanUrl, chooseLanAddress, listLanAddresses } from './network.ts'
import { isLanHostAllowed, isSafeBrowserRequest, readHeader } from './trust.ts'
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
  API_STATE_PATH,
  DEFAULT_PORT,
  ENTRY_PATH,
} from '../shared/constants.ts'
import type { LanApiError, LanServiceError, LanServiceState, LanSettingsPatch } from '../shared/types.ts'

export const name = 'lan-service'
export const inject = ['webServer', 'connection', 'connection.authentication'] as const

/** Validated live configuration. Every field is read through `.get()` when it is used. */
export interface Config {
  /** Whether the LAN-facing listener and portal are active. */
  enabled: Volatile<boolean>
  /** TCP port for the LAN listener (default 3081). */
  port: Volatile<number>
  /** Preferred LAN IPv4 address; empty selects the automatic primary address. */
  address: Volatile<string>
}

export const Config = Schema.object({
  enabled: Schema.boolean().default(false).volatile().description('Enable LAN access to this DSH Web service.'),
  port: Schema.natural().min(1).max(65535).default(DEFAULT_PORT).volatile().description('TCP port of the LAN forwarding listener.'),
  address: Schema.string().default('').volatile().description('Preferred LAN IPv4 address; empty selects automatically.'),
})

const PORTAL_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
} as const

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

/**
 * Read the Host half of the plugin.
 * @param ctx - plugin context with `webServer` and `connection` injected.
 * @param config - validated volatile configuration.
 */
export async function apply(ctx: Context, config: Config): Promise<void> {
  const services = ctx as unknown as HostServices
  let gateway: LanGateway | undefined
  let activeKey: string | undefined
  let activeAddress: string | null = null
  let activePort: number | null = null
  let lastError: LanServiceError | null = null
  let disposed = false
  let reconcileChain: Promise<void> = Promise.resolve()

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

  function buildState(): LanServiceState {
    const enabled = Boolean(config.enabled.get())
    const port = Number(config.port.get())
    const addresses = listLanAddresses()
    const address = chooseLanAddress(addresses, config.address.get() ?? '')
    const listening = gateway?.listening === true
    let entryUrl: string | null = null
    let appUrl: string | null = null
    if (listening && activeAddress !== null && activePort !== null) {
      entryUrl = buildLanUrl(activeAddress, activePort, ENTRY_PATH)
      appUrl = buildLanUrl(activeAddress, activePort, '/')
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
    }
  }

  async function stopGateway(): Promise<void> {
    const current = gateway
    gateway = undefined
    activeKey = undefined
    activeAddress = null
    activePort = null
    if (current === undefined) return
    try {
      await current.close()
    } catch (error) {
      ctx.logger.warn('lan-service: could not close the LAN listener cleanly', error)
    }
  }

  async function applyDesired(): Promise<void> {
    if (disposed) return
    const addresses = listLanAddresses()
    const address = chooseLanAddress(addresses, config.address.get() ?? '')
    const port = Number(config.port.get())
    if (!config.enabled.get()) {
      await stopGateway()
      lastError = null
      return
    }
    if (address === null) {
      await stopGateway()
      lastError = { code: 'no-lan-address' }
      return
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      await stopGateway()
      lastError = { code: 'invalid-config', detail: `port must be an integer from 1 through 65535 (got ${String(port)})` }
      return
    }
    let target: URL
    try {
      target = new URL(services.webServer.getOrigin())
    } catch (error) {
      await stopGateway()
      lastError = { code: 'internal', detail: errorMessage(error) }
      return
    }
    if (target.protocol !== 'http:') {
      await stopGateway()
      lastError = {
        code: 'unsupported-upstream-tls',
        detail: 'The LAN gateway currently requires DSH to listen over plain HTTP; HTTPS listener cookies cannot be sent over the HTTP LAN leg.',
      }
      return
    }
    const key = `${port}|${address}|${target.href}`
    if (gateway !== undefined && activeKey === key && gateway.listening) {
      lastError = null
      return
    }
    await stopGateway()

    const candidate = new LanGateway(target, {
      isHostAllowed: host => isLanHostAllowed(host, address, port),
      renderPortal: (request) => {
        const language = languageFromAcceptLanguage(readHeader(request.headers, 'accept-language'))
        const host = request.headers.host ?? `${address}:${port}`
        return {
          statusCode: 200,
          body: renderPortalPage({ token: readLaunchToken(), language, host }),
          headers: PORTAL_HEADERS,
        }
      },
      log: (message, error) => { ctx.logger.warn(`lan-service: ${message}`, error) },
    })
    try {
      await candidate.listen(port)
      gateway = candidate
      activeKey = key
      activeAddress = address
      activePort = candidate.port
      lastError = null
      ctx.logger.info(`lan-service: LAN gateway listening at http://${address}:${candidate.port}${ENTRY_PATH}`)
    } catch (error) {
      await candidate.close().catch(() => undefined)
      activeKey = undefined
      activeAddress = null
      activePort = null
      lastError = { code: 'listen-failed', detail: errorMessage(error) }
      ctx.logger.warn(`lan-service: could not listen on port ${port}`, error)
    }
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
    const patch: { enabled?: boolean; address?: string } = {}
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
    if (patch.enabled === undefined && patch.address === undefined) {
      return apiError(400, 'invalid_request', 'Provide `enabled` and/or `address`.')
    }
    const target = editable()
    if (target === null) {
      return apiError(409, 'not_writable', 'The active profile is not editable, so the LAN service setting cannot be saved.')
    }
    try {
      await target.editor.edit(target.entry, current => ({ ...current, ...patch }))
    } catch (error) {
      return apiError(500, 'save_failed', errorMessage(error))
    }
    await reconcile()
    return jsonResponse(buildState())
  }

  // Prepend: Connection registers its own authorize listener that checks only
  // its bind host and trustedHosts. Our LAN authority is admitted first while
  // its gateway is running; credentials still go through DSH authentication.
  ctx.on('webserver/authorize', (request: WebAuthRequest, policy: WebAuthPolicy): WebAdmission | undefined => {
    if (gateway === undefined || !gateway.ownsAuthority(readHeader(request.headers, 'host'))) return undefined
    try {
      if (!isSafeBrowserRequest(request.headers)) return { kind: 'deny', status: 403 }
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
    fetch: () => jsonResponse(buildState()),
  }), 'lan-service: state route')

  ctx.effect(() => services.connection.fetch.register({
    path: API_CONFIG_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: handleConfig,
  }), 'lan-service: config route')

  ctx.on('loader/volatile-update', () => {
    if (!disposed) void reconcile()
  })

  ctx.effect(() => {
    return async () => {
      disposed = true
      await reconcileChain
      await stopGateway()
    }
  }, 'lan-service: lifecycle')

  await reconcile()
}
