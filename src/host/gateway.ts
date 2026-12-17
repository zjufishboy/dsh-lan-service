/**
 * The LAN listener: a small HTTP/WebSocket reverse proxy in front of DSH's
 * loopback listener, plus the parameter-free intermediate page.
 */
import http from 'node:http'
import type { IncomingHttpHeaders, IncomingMessage, OutgoingHttpHeaders, RequestOptions, Server, ServerResponse } from 'node:http'
import type { Duplex } from 'node:stream'
import { isSafeBrowserRequest } from './trust.ts'

export interface PortalResponse {
  readonly statusCode: number
  readonly headers: Readonly<Record<string, string>>
  readonly body: string
}

export interface LanGatewayDependencies {
  /** Whether a Host header names this listener's LAN authority. */
  readonly isHostAllowed: (hostHeader: string | undefined) => boolean
  /** Render the intermediate page for a request to the portal path. */
  readonly renderPortal: (request: IncomingMessage) => PortalResponse
  /** Optional logger for upstream failures. */
  readonly log?: (message: string, error?: unknown) => void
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

function stripHeaders(headers: IncomingHttpHeaders, excluded: ReadonlySet<string>): OutgoingHttpHeaders {
  const result: OutgoingHttpHeaders = {}
  for (const [key, value] of Object.entries(headers)) {
    if (value === undefined || excluded.has(key.toLowerCase())) continue
    result[key] = value
  }
  return result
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

/** A disposable HTTP + WebSocket gateway bound to one LAN TCP port. */
export class LanGateway {
  private server: Server | undefined
  private actualPort = 0
  private readonly upgradedSockets = new Set<Duplex>()
  private readonly target: URL
  private readonly endpoint: { hostname: string; port: number }
  private readonly deps: LanGatewayDependencies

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

  /** Whether a Host header belongs to this running LAN authority. */
  ownsAuthority(hostHeader: string | undefined): boolean {
    return this.listening && this.deps.isHostAllowed(hostHeader)
  }

  /** Bind the listener. Rejects with the original listen error (for example EADDRINUSE). */
  async listen(port: number, host = '0.0.0.0'): Promise<number> {
    if (this.server !== undefined) throw new Error('LAN gateway is already listening')
    const server = http.createServer(this.onRequest)
    server.on('upgrade', this.onUpgrade)
    server.on('clientError', (_error, socket) => {
      sendText(socket as Duplex, 400, 'Bad request\n')
    })
    // Long-lived SSE and WebSocket streams must not be cut off by idle timers.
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
      this.deps.log?.('LAN listener error', error)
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
      if (!this.deps.isHostAllowed(request.headers.host) || !isSafeBrowserRequest(request.headers)) {
        this.respond(response, 403, 'Forbidden\n')
        return
      }
      const pathname = new URL(request.url ?? '/', 'http://lan.invalid').pathname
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
        const portal = this.deps.renderPortal(request)
        const body = Buffer.from(portal.body, 'utf8')
        response.writeHead(portal.statusCode, {
          ...portal.headers,
          'content-length': body.byteLength,
        })
        response.end(request.method === 'HEAD' ? undefined : body)
        return
      }
      this.forwardHttp(request, response)
    } catch (error) {
      this.deps.log?.('LAN gateway request failed', error)
      if (!response.headersSent) this.respond(response, 500, 'Internal error\n')
      else response.destroy()
    }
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

  private forwardHttp(request: IncomingMessage, response: ServerResponse): void {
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
        response.writeHead(
          upstreamResponse.statusCode ?? 502,
          upstreamResponse.statusMessage,
          stripHeaders(upstreamResponse.headers, HOP_BY_HOP),
        )
      } catch (error) {
        this.deps.log?.('LAN gateway could not relay upstream response headers', error)
        upstreamResponse.resume()
        response.destroy()
        return
      }
      upstreamResponse.on('error', () => { response.destroy() })
      upstreamResponse.pipe(response)
    })
    upstreamRequest.on('error', (error) => {
      this.deps.log?.('LAN gateway upstream request failed', error)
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
      if (!this.deps.isHostAllowed(request.headers.host) || !isSafeBrowserRequest(request.headers)) {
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
          this.deps.log?.('LAN gateway upgrade relay failed', error)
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
        // The upstream declined the upgrade (for example with 401 or 404).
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
        this.deps.log?.('LAN gateway upstream upgrade failed', error)
        sendText(clientSocket, 502, 'DSH is not reachable on its local listener.\n')
      })
      clientSocket.on('error', () => { upstreamRequest.destroy() })
      clientSocket.on('close', () => { upstreamRequest.destroy() })
      upstreamRequest.end()
    } catch (error) {
      this.deps.log?.('LAN gateway upgrade failed', error)
      sendText(clientSocket, 500, 'Internal error\n')
    }
  }
}
