/** Local, bounded audit trail for public FRP access. Tokens and cookies are never written. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { RemoteAccessEvent, RemoteAccessLogEntry } from '../shared/types.ts'

export type RemoteAccessLogInput = Omit<RemoteAccessLogEntry, 'id' | 'at'>

const EVENTS = new Set<RemoteAccessEvent>([
  'portal_opened',
  'login_success',
  'login_failed',
  'rate_limited',
  'direct_login_success',
  'direct_login_failed',
  'direct_login_blocked',
])

function isEntry(value: unknown): value is RemoteAccessLogEntry {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'string'
    && typeof record.at === 'string'
    && typeof record.sourceIp === 'string'
    && typeof record.host === 'string'
    && typeof record.event === 'string'
    && EVENTS.has(record.event as RemoteAccessEvent)
    && (record.detail === undefined || typeof record.detail === 'string')
}

/** Bounded in-memory + JSONL audit log under the local DSH data directory. */
export class RemoteAccessLog {
  private entries: RemoteAccessLogEntry[] = []
  private sequence = 0
  private readonly maxEntries: number
  private readonly filePath: string

  constructor(filePath: string, maxEntries = 500) {
    this.filePath = filePath
    this.maxEntries = Math.max(1, maxEntries)
    this.load()
  }

  private load(): void {
    try {
      if (!existsSync(this.filePath)) return
      const lines = readFileSync(this.filePath, 'utf8').split(/\r?\n/u).filter(line => line.trim() !== '')
      const parsed: RemoteAccessLogEntry[] = []
      for (const line of lines) {
        try {
          const value: unknown = JSON.parse(line)
          if (isEntry(value)) parsed.push(value)
        } catch {
          // Ignore a malformed line; one corrupt record must not hide the rest.
        }
      }
      this.entries = parsed.slice(-this.maxEntries)
    } catch {
      this.entries = []
    }
  }

  /** Append one event; returns the stored entry. Never throws on a local write failure. */
  append(input: RemoteAccessLogInput): RemoteAccessLogEntry {
    const entry: RemoteAccessLogEntry = {
      id: `${Date.now().toString(36)}-${(this.sequence++).toString(36)}`,
      at: new Date().toISOString(),
      sourceIp: input.sourceIp.slice(0, 128),
      host: input.host.slice(0, 255),
      event: input.event,
      ...input.detail === undefined ? {} : { detail: input.detail.slice(0, 200) },
    }
    this.entries.push(entry)
    if (this.entries.length > this.maxEntries) this.entries.splice(0, this.entries.length - this.maxEntries)
    this.persist()
    return entry
  }

  /** Newest first. */
  list(): RemoteAccessLogEntry[] {
    return [...this.entries].reverse()
  }

  clear(): void {
    this.entries = []
    this.persist()
  }

  private persist(): void {
    try {
      mkdirSync(dirname(this.filePath), { recursive: true })
      const body = this.entries.length === 0 ? '' : `${this.entries.map(entry => JSON.stringify(entry)).join('\n')}\n`
      writeFileSync(this.filePath, body, { encoding: 'utf8', mode: 0o600 })
    } catch {
      // Per-request logging must never break access to DSH.
    }
  }
}
