/**
 * The exposure gateway: one HTTP/WebSocket reverse proxy in front of DSH's
 * loopback listener. It serves the LAN auto-login page for LAN authorities and
 * a separate manual-token page for the configured public HTTPS authority.
 */
import http from 'node:http'
import { isIP } from 'node:net'
import type { IncomingHttpHeaders, IncomingMessage, OutgoingHttpHeaders, RequestOptions, Server, ServerResponse } from 'node:http'
import type { Duplex } from 'node:stream'
import { isSafeBrowserRequest, isSafeGatewayRequest, readHeader } from './trust.ts'
import type { RemoteAccessLogInput } from './audit.ts'
import type { RemotePortalError } from './remote-portal.ts'

export type GatewayAuthorityKind = 'lan' | 'remote'

export interface PortalResponse {
  readonly statusCode: number
  readonly headers: Readonly<Record<string, string>>
  readonly body: string
}

export interface RemoteGatewayOptions {
  /** Exact public host[:port] (lowercase, default :443 removed), e.g. dsh.example.com. */
  readonly host: string
  readonly renderPage: (request: IncomingMessage, error?: RemotePortalError) => PortalResponse
}

export interface LanGatewayDependencies {
  /** Admit the current LAN authority (selected IP or loopback on the exact port). */
  readonly isLanHostAllowed?: (hostHeader: string | undefined) => boolean
  /** Public FRP authority. Omit when remote access is not active. */
  readonly remote?: RemoteGatewayOptions
  /** Render the LAN auto-login page. */
  readonly renderPortal?: (request: IncomingMessage) => PortalResponse
  /** Optional logger for proxy errors. */
  readonly log?: (message: string, error?: unknown) => void
  /** Audit callback for FRP-mode security events. */
  readonly audit?: (entry: RemoteAccessLogInput) => void
}

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'proxy-connection',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
])

const MAX_AUTH_BODY_BYTES = 16 * 1024
const MAX_TOKEN_LENGTH = 4096
const FAILURE_LIMIT = 10
const FAILURE_WINDOW_MS = 10 * 60 * 1000

function stripHeaders(headers: IncomingHttpHeaders, excluded: ReadonlySet<string>): OutgoingHttpHeaders {
  const result: OutgoingHttpHeaders = {}
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined || excluded.has(key.toLowerCase())) continue
    result[key] = value
  }
  return result
}

function addSecureCookie(cookie: string): string {
  return /;\s*Secure\b/iu.test(cookie) ? cookie : `${cookie}; Secure`
}

/** Add `Secure` to every Set-Cookie on a public HTTPS leg; DSH only knows its local HTTP listener. */
function secureResponseHeaders(headers: OutgoingHttpHeaders): OutgoingHttpHeaders {
  const raw = headers['set-cookie']
  if (raw === undefined) return headers
  const cookies = Array.isArray(raw) ? raw : [String(raw)]
  return { ...headers, 'set-cookie': cookies.map(addSecureCookie) }
}

function endpointOf(target: URL): { hostname: string; port: number } {
  return {
    hostname: target.hostname.replace(/^\[|\]$/gu, ''),
    port: target.port === '' ? 80 : Number(target.port),
  }
}

function rawResponseHead(status: number, statusMessage: string | undefined, rawHeaders: string[]): string {
  const lines = [`HTTP/1.1 ${status} ${statusMessage ?? http.STATUS_CODES[status] ?? ''}`]
  for (let index = 0; index < rawHeaders.length; index += 2) {
    lines.push(`${rawHeaders[index] ?? ''}: ${rawHeaders[index + 1] ?? ''}`)
  }
  return `${lines.join('\r\n')}\r\n\r\n`
}

function sendText(socket: Duplex, status: number, body: string, extraHeaders = ''): void {
  if (socket.destroyed) return
  const payload = Buffer.from(body, 'utf8')
  try {
    socket.end(
      `HTTP/1.1 ${status} ${http.STATUS_CODES[status] ?? 'Error'}\r\n`
      + 'Content-Type: text/plain; charset=utf-8\r\n'
      + 'Cache-Control: no-store\r\n'
      + `Content-Length: ${payload.byteLength}\r\n`
      + extraHeaders
      + 'Connection: close\r\n\r\n'
      + body,
    )
  } catch {
    socket.destroy()
  }
}

/** Normalize a public Host header. Only the default HTTPS port is stripped. */
export function normalizePublicHost(hostHeader: string): string {
  const lower = hostHeader.trim().toLowerCase()
  return lower.endsWith(':443') ? lower.slice(0, -4) : lower
}

function normalizeSourceIp(value: string): string {
  const trimmed = value.trim()
  return trimmed.startsWith('::ffff:') ? trimmed.slice(7) : trimmed
}

/** Extract either a bare token or the `token` query parameter from a pasted login link. */
export function extractTokenInput(input: string): string | null {
  const trimmed = input.trim()
  if (trimmed === '' || trimmed.length > MAX_TOKEN_LENGTH) return null
  try {
    const url = new URL(trimmed)
    const token = url.searchParams.get('token')
    if (token !== null && token !== '') return token.slice(0, MAX_TOKEN_LENGTH)
  } catch {
    // Not a URL; treat it as a bare token below.
  }
  return trimmed
}

/** A disposable HTTP + WebSocket gateway bound to one LAN/local TCP port. */
export class LanGateway {
  private server: Server | undefined
  private actualPort = 0
  private readonly upgradedSockets = new Set<Duplex>()
  private readonly target: URL
  private readonly endpoint: { hostname: string; port: number }
  private readonly deps: LanGatewayDependencies
  private readonly failures = new Map<string, { count: number; resetAt: number }>()

  constructor(targetOrigin: URL, deps: LanGatewayDependencies) {
    if (targetOrigin.protocol !== 'http:') {
      throw new Error('LanGateway requires an http: upstream origin')
    }
    this.deps = deps
    this.target = new URL(targetOrigin.href)
    this.endpoint = endpointOf(this.target)
  }

  /** Whether the listener is bound and accepting connections. */
  get listening(): boolean {
    return this.server?.listening === true
  }

  /** Actual bound port, including an OS-assigned port when listening on port 0. */
  get port(): number {
    return this.actualPort
  }

  /** Whether a Host header belongs to this running gateway's LAN or public authority. */
  ownsAuthority(hostHeader: string | undefined): boolean {
    return this.listening && this.classifyAuthority(hostHeader) !== null
  }

  /** Identify which exposure this Host belongs to, or null when it must be rejected. */
  classifyAuthority(hostHeader: string | undefined): GatewayAuthorityKind | null {
    if (this.deps.isLanHostAllowed?.(hostHeader) === true) return 'lan'
    if (this.deps.remote !== undefined && hostHeader !== undefined
      && normalizePublicHost(hostHeader) === normalizePublicHost(this.deps.remote.host)) return 'remote'
    return null
  }

  /** Bind the listener. Rejects with the original listen error (for example EADDRINUSE). */
  async listen(port: number, host = '0.0.0.0'): Promise<number> {
    if (this.server !== undefined) throw new Error('LAN gateway is already listening')
    const server = http.createServer(this.onRequest)
    server.on('upgrade', this.onUpgrade)
    server.on('clientError', (_error, socket) => {
      sendText(socket as Duplex, 400, 'Bad request\n')
    })
    server.requestTimeout = 0
    server.timeout = 0
    server.headersTimeout = 60_000
    server.keepAliveTimeout = 65_000
    this.server = server

    try {
      await new Promise<void>((resolve, reject) => {
        const onError = (error: Error): void => {
          server.off('listening', onListening)
          reject(error)
        }
        const onListening = (): void => {
          server.off('error', onError)
          resolve()
        }
        server.once('error', onError)
        server.once('listening', onListening)
        server.listen(port, host)
      })
    } catch (error) {
      this.server = undefined
      server.removeAllListeners()
      try { server.close() } catch { /* the listen never completed */ }
      throw error
    }

    server.on('error', (error) => {
      this.deps.log?.('gateway listener error', error)
    })
    const address = server.address()
    this.actualPort = typeof address === 'object' && address !== null ? address.port : port
    return this.actualPort
  }

  /** Close the listener and every open HTTP, SSE and WebSocket connection. */
  async close(): Promise<void> {
    const server = this.server
    this.server = undefined
    if (server === undefined) return
    await new Promise<void>((resolve) => {
      server.close(() => { resolve() })
      server.closeAllConnections()
      for (const socket of this.upgradedSockets) socket.destroy()
      this.upgradedSockets.clear()
    })
  }

  private readonly onRequest = (request: IncomingMessage, response: ServerResponse): void => {
    try {
      const kind = this.classifyAuthority(request.headers.host)
      const requestUrl = new URL(request.url ?? '/', 'http://gateway.invalid')
      if (kind === null || !isSafeGatewayRequest(
        request.headers,
        kind === 'remote' ? 'https' : 'http',
        kind,
        request.method,
        request.url ?? '/',
      )) {
        this.respond(response, 403, 'Forbidden\n')
        return
      }
      const pathname = requestUrl.pathname
      if (kind === 'lan') {
        this.serveLanRequest(request, response, pathname)
        return
      }
      this.serveRemoteRequest(request, response, pathname)
    } catch (error) {
      this.deps.log?.('gateway request failed', error)
      if (!response.headersSent) this.respond(response, 500, 'Internal error\n')
      else response.destroy()
    }
  }

  private serveLanRequest(request: IncomingMessage, response: ServerResponse, pathname: string): void {
    if (pathname === '/lan') {
      response.writeHead(308, { location: '/lan/', 'cache-control': 'no-store', 'content-length': 0 })
      response.end()
      return
    }
    if (pathname === '/lan/' || pathname === '/lan/index.html') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { allow: 'GET, HEAD', 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' })
        response.end('Method Not Allowed\n')
        return
      }
      const portal = this.deps.renderPortal?.(request)
      if (portal === undefined) {
        this.respond(response, 404, 'Not Found\n')
        return
      }
      this.respondPortal(response, portal, request.method === 'HEAD')
      return
    }
    this.forwardHttp(request, response, 'lan')
  }

  private serveRemoteRequest(request: IncomingMessage, response: ServerResponse, pathname: string): void {
    const requestUrl = new URL(request.url ?? '/', 'http://gateway.invalid')
    if (requestUrl.searchParams.has('token')) {
      // Public direct-token links are forbidden: the token must never reach
      // DSH from the public authority as a query parameter. LAN direct links
      // and the manual POST /remote/auth exchange are separate code paths.
      this.record({
        sourceIp: this.sourceIpFor(request, 'remote'),
        host: request.headers.host ?? this.deps.remote?.host ?? '',
        event: 'direct_login_blocked',
        detail: 'query_token_disabled_on_public_entry',
      })
      const method = (request.method ?? 'GET').toUpperCase()
      if (method === 'GET' || method === 'HEAD') {
        response.writeHead(303, { location: '/remote/', 'cache-control': 'no-store', 'content-length': 0 })
        response.end()
      } else {
        this.respond(response, 403, 'Token query login is disabled on the public entry. Use the /remote/ form.\n')
      }
      return
    }
    if (pathname === '/remote') {
      response.writeHead(308, { location: '/remote/', 'cache-control': 'no-store', 'content-length': 0 })
      response.end()
      return
    }
    if (pathname === '/remote/' || pathname === '/remote/index.html') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { allow: 'GET, HEAD', 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' })
        response.end('Method Not Allowed\n')
        return
      }
      if (request.method === 'GET') {
        this.record({
          sourceIp: this.sourceIpFor(request, 'remote'),
          host: request.headers.host ?? this.deps.remote?.host ?? '',
          event: 'portal_opened',
        })
      }
      this.renderRemotePage(request, response, null, 200, request.method === 'HEAD')
      return
    }
    if (pathname === '/remote/auth') {
      if (request.method !== 'POST') {
        response.writeHead(405, { allow: 'POST', 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' })
        response.end('Method Not Allowed\n')
        return
      }
      void this.handleRemoteAuth(request, response).catch((error: unknown) => {
        this.deps.log?.('remote token submission failed', error)
        if (!response.headersSent) this.respond(response, 500, 'Internal error\n')
        else response.destroy()
      })
      return
    }
    // The LAN auto-login page embeds the launch token. Never serve it on the public authority.
    if (pathname === '/lan' || pathname.startsWith('/lan/')) {
      this.respond(response, 404, 'Not Found\n')
      return
    }
    // Audit logs may only be viewed locally or over the LAN.
    if (pathname === '/api/lan-service/logs' || pathname.startsWith('/api/lan-service/logs/')) {
      this.respond(response, 403, 'Forbidden\n')
      return
    }
    this.forwardHttp(request, response, 'remote')
  }

  private renderRemotePage(
    request: IncomingMessage,
    response: ServerResponse,
    error: RemotePortalError,
    statusCode = 200,
    headOnly = false,
  ): void {
    const page = this.deps.remote?.renderPage(request, error) ?? {
      statusCode: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
      body: 'Remote entry is not configured.\n',
    }
    const body = Buffer.from(page.body, 'utf8')
    response.writeHead(statusCode, {
      ...page.headers,
      'content-length': body.byteLength,
    })
    response.end(headOnly ? undefined : body)
  }

  private respondPortal(response: ServerResponse, portal: PortalResponse, headOnly: boolean): void {
    const body = Buffer.from(portal.body, 'utf8')
    response.writeHead(portal.statusCode, { ...portal.headers, 'content-length': body.byteLength })
    response.end(headOnly ? undefined : body)
  }

  private async handleRemoteAuth(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const sourceIp = this.sourceIpFor(request, 'remote')
    const host = request.headers.host ?? this.deps.remote?.host ?? ''
    const contentType = String(request.headers['content-type'] ?? '').split(';', 1)[0]?.trim().toLowerCase()
    if (contentType !== 'application/x-www-form-urlencoded') {
      this.respond(response, 400, 'Expected an application/x-www-form-urlencoded form.\n')
      return
    }
    const chunks: Buffer[] = []
    let size = 0
    for await (const chunk of request) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array)
      size += buffer.byteLength
      if (size > MAX_AUTH_BODY_BYTES) {
        this.respond(response, 413, 'Request body is too large.\n')
        request.destroy()
        return
      }
      chunks.push(buffer)
    }

    if (this.isRateLimited(sourceIp)) {
      this.record({ sourceIp, host, event: 'rate_limited', detail: 'too_many_failed_attempts' })
      this.renderRemotePage(request, response, 'rate_limited', 429)
      return
    }

    const params = new URLSearchParams(Buffer.concat(chunks).toString('utf8'))
    const rawToken = params.get('token') ?? ''
    const token = extractTokenInput(rawToken)
    if (token === null) {
      this.recordFailure(sourceIp)
      this.record({ sourceIp, host, event: 'login_failed', detail: 'missing_token' })
      this.renderRemotePage(request, response, 'missing_token', 400)
      return
    }

    let result: { status: number; cookies: string[] }
    try {
      result = await this.exchangeToken(token, host)
    } catch (error) {
      this.deps.log?.('token exchange request failed', error)
      this.recordFailure(sourceIp)
      this.record({ sourceIp, host, event: 'login_failed', detail: 'exchange_unreachable' })
      this.renderRemotePage(request, response, 'exchange_failed', 502)
      return
    }

    const success = result.status >= 300 && result.status < 400
      && result.cookies.some(cookie => cookie.includes('dsh-auth-'))
    if (!success) {
      this.recordFailure(sourceIp)
      this.record({ sourceIp, host, event: 'login_failed', detail: 'invalid_token' })
      this.renderRemotePage(request, response, 'invalid_token', 401)
      return
    }

    this.failures.delete(sourceIp)
    this.record({ sourceIp, host, event: 'login_success', detail: 'manual_token' })
    response.writeHead(303, {
      location: '/',
      'set-cookie': result.cookies.map(addSecureCookie),
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
    })
    response.end()
  }

  /** Exchange the manually entered DSH launch token for DSH's own session cookie. */
  private exchangeToken(token: string, publicHost: string): Promise<{ status: number; cookies: string[] }> {
    return new Promise((resolve, reject) => {
      const upstream = http.request({
        hostname: this.endpoint.hostname,
        port: this.endpoint.port,
        method: 'GET',
        path: `/?token=${encodeURIComponent(token)}`,
        headers: { host: publicHost, accept: 'text/html', connection: 'close' },
      }, (upstreamResponse) => {
        const rawCookies = upstreamResponse.headers['set-cookie'] ?? []
        const cookies = Array.isArray(rawCookies) ? rawCookies : [rawCookies]
        upstreamResponse.resume()
        upstreamResponse.on('end', () => {
          resolve({ status: upstreamResponse.statusCode ?? 0, cookies })
        })
      })
      upstream.setTimeout(8000, () => { upstream.destroy(new Error('token exchange timed out')) })
      upstream.on('error', reject)
      upstream.end()
    })
  }

  private isRateLimited(sourceIp: string): boolean {
    const record = this.failures.get(sourceIp)
    if (record === undefined) return false
    if (record.resetAt <= Date.now()) {
      this.failures.delete(sourceIp)
      return false
    }
    return record.count >= FAILURE_LIMIT
  }

  private recordFailure(sourceIp: string): void {
    const now = Date.now()
    const record = this.failures.get(sourceIp)
    if (record === undefined || record.resetAt <= now) {
      this.failures.set(sourceIp, { count: 1, resetAt: now + FAILURE_WINDOW_MS })
    } else {
      record.count += 1
    }
    if (this.failures.size > 1000) {
      for (const [key, value] of this.failures) if (value.resetAt <= now) this.failures.delete(key)
    }
  }

  private sourceIpFor(request: IncomingMessage, kind: GatewayAuthorityKind): string {
    if (kind === 'remote') {
      const realIp = readHeader(request.headers, 'x-real-ip')
      if (realIp !== undefined) {
        const normalized = normalizeSourceIp(realIp)
        if (isIP(normalized) !== 0) return normalized
      }
    }
    return normalizeSourceIp(request.socket.remoteAddress ?? 'unknown')
  }

  private record(entry: RemoteAccessLogInput): void {
    try { this.deps.audit?.(entry) } catch { /* auditing must not break access */ }
  }

  private respond(response: ServerResponse, status: number, body: string): void {
    if (response.headersSent) {
      response.destroy()
      return
    }
    const payload = Buffer.from(body, 'utf8')
    response.writeHead(status, {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': payload.byteLength,
    })
    response.end(payload)
  }

  private forwardHttp(request: IncomingMessage, response: ServerResponse, kind: GatewayAuthorityKind): void {
    const excluded = new Set(HOP_BY_HOP)
    excluded.add('expect')
    const options: RequestOptions = {
      hostname: this.endpoint.hostname,
      port: this.endpoint.port,
      method: request.method ?? 'GET',
      path: request.url ?? '/',
      headers: stripHeaders(request.headers, excluded),
    }

    const upstreamRequest = http.request(options, (upstreamResponse) => {
      if (response.destroyed) {
        upstreamResponse.resume()
        return
      }
      try {
        let responseHeaders = stripHeaders(upstreamResponse.headers, HOP_BY_HOP)
        if (kind === 'remote') responseHeaders = secureResponseHeaders(responseHeaders)
        response.writeHead(upstreamResponse.statusCode ?? 502, upstreamResponse.statusMessage, responseHeaders)
      } catch (error) {
        this.deps.log?.('gateway could not relay upstream response headers', error)
        upstreamResponse.resume()
        response.destroy()
        return
      }
      upstreamResponse.on('error', () => { response.destroy() })
      upstreamResponse.pipe(response)
    })
    upstreamRequest.on('error', (error) => {
      this.deps.log?.('gateway upstream request failed', error)
      if (!response.headersSent) this.respond(response, 502, 'DSH is not reachable on its local listener.\n')
      else response.destroy()
    })
    response.on('close', () => {
      if (!response.writableEnded && !upstreamRequest.destroyed) upstreamRequest.destroy()
    })
    request.on('aborted', () => { upstreamRequest.destroy() })
    request.pipe(upstreamRequest)
  }

  private readonly onUpgrade = (request: IncomingMessage, clientSocket: Duplex, head: Buffer): void => {
    try {
      const kind = this.classifyAuthority(request.headers.host)
      if (kind === null || !isSafeBrowserRequest(request.headers, kind === 'remote' ? 'https' : 'http')) {
        sendText(clientSocket, 403, 'Forbidden\n')
        return
      }
      const pathname = new URL(request.url ?? '/', 'http://gateway.invalid').pathname
      if (kind === 'remote' && (pathname === '/api/lan-service/logs' || pathname.startsWith('/api/lan-service/logs/'))) {
        sendText(clientSocket, 403, 'Forbidden\n')
        return
      }
      const upgradeExcluded = new Set(['proxy-authenticate', 'proxy-authorization', 'proxy-connection'])
      const upstreamRequest = http.request({
        hostname: this.endpoint.hostname,
        port: this.endpoint.port,
        method: request.method ?? 'GET',
        path: request.url ?? '/',
        headers: stripHeaders(request.headers, upgradeExcluded),
      })

      upstreamRequest.on('upgrade', (upstreamResponse, upstreamSocket, upstreamHead) => {
        if (clientSocket.destroyed) {
          upstreamSocket.destroy()
          return
        }
        try {
          clientSocket.write(rawResponseHead(
            upstreamResponse.statusCode ?? 101,
            upstreamResponse.statusMessage,
            upstreamResponse.rawHeaders,
          ))
          if (upstreamHead.byteLength > 0) clientSocket.write(upstreamHead)
          if (head.byteLength > 0) upstreamSocket.write(head)
        } catch (error) {
          this.deps.log?.('gateway upgrade relay failed', error)
          upstreamSocket.destroy()
          clientSocket.destroy()
          return
        }
        upstreamSocket.pipe(clientSocket)
        clientSocket.pipe(upstreamSocket)
        this.upgradedSockets.add(upstreamSocket)
        this.upgradedSockets.add(clientSocket)
        const destroyBoth = (): void => {
          if (!upstreamSocket.destroyed) upstreamSocket.destroy()
          if (!clientSocket.destroyed) clientSocket.destroy()
        }
        upstreamSocket.on('error', destroyBoth)
        clientSocket.on('error', destroyBoth)
        upstreamSocket.on('close', () => {
          this.upgradedSockets.delete(upstreamSocket)
          if (!clientSocket.destroyed) clientSocket.end()
        })
        clientSocket.on('close', () => {
          this.upgradedSockets.delete(clientSocket)
          if (!upstreamSocket.destroyed) upstreamSocket.destroy()
        })
      })

      upstreamRequest.on('response', (upstreamResponse) => {
        if (clientSocket.destroyed) {
          upstreamResponse.resume()
          return
        }
        try {
          clientSocket.write(rawResponseHead(
            upstreamResponse.statusCode ?? 502,
            upstreamResponse.statusMessage,
            upstreamResponse.rawHeaders,
          ))
        } catch {
          upstreamResponse.resume()
          clientSocket.destroy()
          return
        }
        upstreamResponse.on('error', () => { clientSocket.destroy() })
        upstreamResponse.pipe(clientSocket)
      })

      upstreamRequest.on('error', (error) => {
        this.deps.log?.('gateway upstream upgrade failed', error)
        sendText(clientSocket, 502, 'DSH is not reachable on its local listener.\n')
      })
      clientSocket.on('error', () => { upstreamRequest.destroy() })
      clientSocket.on('close', () => { upstreamRequest.destroy() })
      upstreamRequest.end()
    } catch (error) {
      this.deps.log?.('gateway upgrade failed', error)
      sendText(clientSocket, 500, 'Internal error\n')
    }
  }
}
