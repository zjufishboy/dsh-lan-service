import os from 'node:os'

/** The fields used from one `os.networkInterfaces()` entry. */
export interface NetworkInterfaceLike {
  readonly address: string
  readonly family: string | number
  readonly internal: boolean
}

/** A testable shape for `os.networkInterfaces()`. */
export type NetworkInterfaceMap = Readonly<Record<string, readonly NetworkInterfaceLike[] | undefined>>

function isUsableIpv4(address: string): boolean {
  const parts = address.split('.')
  if (parts.length !== 4) return false
  if (!parts.every(part => /^\d{1,3}$/u.test(part) && Number(part) <= 255)) return false
  return !address.startsWith('127.') && !address.startsWith('169.254.') && address !== '0.0.0.0'
}

function addressRank(address: string): number {
  const octets = address.split('.').map(Number)
  if (address.startsWith('192.168.')) return 0
  if (octets[0] === 10) return 1
  if (octets[0] === 172 && (octets[1] ?? 0) >= 16 && (octets[1] ?? 0) <= 31) return 2
  return 3
}

/**
 * Non-loopback IPv4 addresses suitable for a LAN URL.
 *
 * Private RFC 1918 ranges are preferred (192.168/16, then 10/8, then
 * 172.16/12), and interface enumeration order breaks ties. Link-local,
 * loopback and unspecified addresses are excluded.
 */
export function listLanAddresses(interfaces: NetworkInterfaceMap = os.networkInterfaces()): string[] {
  const seen = new Set<string>()
  const addresses: string[] = []
  for (const entries of Object.values(interfaces)) {
    for (const info of entries ?? []) {
      if (info.internal) continue
      if (info.family !== 'IPv4' && info.family !== 4) continue
      if (!isUsableIpv4(info.address) || seen.has(info.address)) continue
      seen.add(info.address)
      addresses.push(info.address)
    }
  }
  return addresses
    .map((address, index) => ({ address, index, rank: addressRank(address) }))
    .sort((left, right) => left.rank - right.rank || left.index - right.index)
    .map(entry => entry.address)
}

/**
 * Pick the address to advertise. An explicit preference wins only while that
 * address is still present on this machine; otherwise the automatic primary
 * is used.
 */
export function chooseLanAddress(addresses: readonly string[], preferred?: string | null): string | null {
  if (preferred && addresses.includes(preferred)) return preferred
  return addresses[0] ?? null
}

/** Build an IPv4 LAN URL for one listener path. */
export function buildLanUrl(address: string, port: number, pathname: string): string {
  const host = address.includes(':') ? `[${address}]` : address
  const suffix = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `http://${host}:${port}${suffix}`
}

/** Loopback hostnames that may reach the LAN listener for local testing. */
export function isLoopbackHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/gu, '')
  return normalized === 'localhost'
    || normalized === '::1'
    || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/u.test(normalized)
}
