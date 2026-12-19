/** Host/Origin checks for the LAN-facing listener and its DSH authorization bridge. */
import { isLoopbackHostname } from './network.ts'

/** Headers accepted from Node's `IncomingHttpHeaders` or the Fetch API. */
export type HeaderSource = Headers | Readonly<Record<string, string | readonly string[] | undefined>>

/** Read one case-insensitive header from either supported header shape. */
export function readHeader(headers: HeaderSource, name: string): string | undefined {
  if (headers instanceof Headers) return headers.get(name) ?? undefined
  const lower = name.toLowerCase()
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== lower) continue
    if (typeof value === 'string') return value
    if (Array.isArray(value)) return value[0]
  }
  return undefined
}

interface ParsedAuthority {
  readonly hostname: string
  readonly host: string
  readonly port: number
}

function parseAuthority(hostHeader: string | undefined): ParsedAuthority | null {
  if (hostHeader === undefined || hostHeader === '') return null
  try {
    const url = new URL(`http://${hostHeader}`)
    if (url.username !== '' || url.password !== '') return null
    if (url.pathname !== '/' || url.search !== '' || url.hash !== '') return null
    const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/gu, '')
    if (hostname === '') return null
    return {
      hostname,
      host: url.host.toLowerCase(),
      port: url.port === '' ? 80 : Number(url.port),
    }
  } catch {
    return null
  }
}

/**
 * Whether a Host header names the LAN listener: the chosen LAN address (or an
 * explicitly allowed loopback address for local testing) on the exact port.
 */
export function isLanHostAllowed(
  hostHeader: string | undefined,
  address: string,
  port: number,
  allowLoopback = true,
): boolean {
  const parsed = parseAuthority(hostHeader)
  if (parsed === null || parsed.port !== port) return false
  if (parsed.hostname === address.toLowerCase()) return true
  return allowLoopback && isLoopbackHostname(parsed.hostname)
}

/**
 * Reject cross-site browser requests and origins that do not exactly match
 * the received Host. Mirrors the important parts of DSH's browser-trust fence
 * for the authority this plugin adds.
 */
export function isSafeBrowserRequest(headers: HeaderSource, expectedScheme: 'http' | 'https' = 'http'): boolean {
  const fetchSite = readHeader(headers, 'sec-fetch-site')?.toLowerCase()
  if (fetchSite === 'cross-site') return false
  const origin = readHeader(headers, 'origin')
  if (origin === undefined) return true
  const hostHeader = readHeader(headers, 'host')
  if (hostHeader === undefined) return false
  let originUrl: URL
  let hostUrl: URL
  try {
    originUrl = new URL(origin)
    hostUrl = new URL(`http://${hostHeader}`)
  } catch {
    return false
  }
  if (originUrl.protocol !== `${expectedScheme}:`) return false
  if (originUrl.username !== '' || originUrl.password !== '') return false
  return originUrl.host.toLowerCase() === hostUrl.host.toLowerCase()
}

/**
 * Browser-origin gate for a gateway request. Strict same-origin rules apply
 * everywhere except GET/HEAD navigations that open an entry portal (and direct
 * token links that the public gateway immediately blocks and redirects). Those
 * top-level pages are intentionally reachable from a QR scanner or an external
 * link (browsers mark them `Sec-Fetch-Site: cross-site`), and the portals
 * themselves are public, script-free HTML. State-changing methods and every
 * API/WebSocket request keep the strict same-origin check.
 */
export function isSafeGatewayRequest(
  headers: HeaderSource,
  expectedScheme: 'http' | 'https',
  kind: 'lan' | 'remote',
  method: string | undefined,
  pathAndQuery: string,
): boolean {
  if (isSafeBrowserRequest(headers, expectedScheme)) return true
  let url: URL
  try {
    url = new URL(pathAndQuery, 'http://gateway.invalid')
  } catch {
    return false
  }
  const upper = (method ?? 'GET').toUpperCase()
  // Chrome/Firefox send `Origin: null` on a same-origin form POST when the
  // response used Referrer-Policy: no-referrer (the public portal deliberately
  // does). Fetch Metadata still proves the submission came from this origin.
  if (kind === 'remote' && upper === 'POST' && url.pathname === '/remote/auth'
    && readHeader(headers, 'origin') === 'null'
    && readHeader(headers, 'sec-fetch-site')?.toLowerCase() === 'same-origin') {
    const mode = readHeader(headers, 'sec-fetch-mode')?.toLowerCase()
    const dest = readHeader(headers, 'sec-fetch-dest')?.toLowerCase()
    if ((mode === undefined || mode === 'navigate') && (dest === undefined || dest === 'document')) return true
  }
  if (upper !== 'GET' && upper !== 'HEAD') return false
  if (url.pathname === '/' && url.searchParams.has('token')) return true
  if (kind === 'remote') {
    return url.pathname === '/remote' || url.pathname === '/remote/' || url.pathname === '/remote/index.html'
  }
  return url.pathname === '/lan' || url.pathname === '/lan/' || url.pathname === '/lan/index.html'
}
