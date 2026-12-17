/** Why the LAN listener is not currently usable. */
export type LanServiceErrorCode =
  | 'no-lan-address'
  | 'listen-failed'
  | 'unsupported-upstream-tls'
  | 'invalid-config'
  | 'internal'

/** A failure surfaced by the Settings page. */
export interface LanServiceError {
  readonly code: LanServiceErrorCode
  /** Optional technical detail shown as supporting text. */
  readonly detail?: string
}

/** Snapshot returned by the authenticated state route. */
export interface LanServiceState {
  /** Whether the persisted setting asks for LAN access. */
  readonly enabled: boolean
  /** Whether the LAN listener is bound and serving. */
  readonly running: boolean
  /** Whether the active profile entry can be edited through the config editor. */
  readonly writable: boolean
  /** TCP port of the LAN listener. */
  readonly port: number
  /** Preferred LAN address: the explicit choice, or the automatic primary. */
  readonly address: string | null
  /** Non-loopback IPv4 addresses found on this machine. */
  readonly addresses: readonly string[]
  /** Parameter-free entry URL encoded in the QR code, when the listener runs. */
  readonly entryUrl: string | null
  /** LAN origin of DSH, when the listener runs. */
  readonly appUrl: string | null
  /** Current listener error, if any. */
  readonly error: LanServiceError | null
}

/** Body accepted by POST /api/lan-service/config. */
export interface LanSettingsPatch {
  readonly enabled?: boolean
  /** One of `LanServiceState.addresses`, or an empty string for automatic selection. */
  readonly address?: string
}

/** Error body returned by the exact fetch routes. */
export interface LanApiError {
  readonly error: {
    readonly code: string
    readonly message: string
  }
}
