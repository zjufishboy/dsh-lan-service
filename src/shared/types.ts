/** Why the LAN listener is not currently usable. */
export type LanServiceErrorCode =
  | 'no-lan-address'
  | 'listen-failed'
  | 'unsupported-upstream-tls'
  | 'invalid-config'
  | 'internal'

/** A failure surfaced by the Settings page. */
export interface LanServiceError {
  readonly code: LanServiceErrorCode | string
  /** Optional technical detail shown as supporting text. */
  readonly detail?: string
}

/** How the current Settings page was reached. Logs are hidden for `remote`. */
export type LanViewerScope = 'local' | 'lan' | 'remote'

/** Connection state of the managed local frpc process. */
export type RemoteConnectionPhase = 'off' | 'starting' | 'connected' | 'error'

/** State of FRP remote access, embedded in the main state response. */
export interface RemoteServiceState {
  readonly enabled: boolean
  /** frpc child process is alive. */
  readonly running: boolean
  /** frpc reported a successful login and proxy start. */
  readonly connected: boolean
  readonly phase: RemoteConnectionPhase
  readonly writable: boolean
  readonly serverAddr: string
  readonly serverPort: number
  readonly publicUrl: string
  /** Effective frpc executable path (configured or default). */
  readonly frpcPath: string
  /** Whether an frps auth token is stored in the DSH credentials service. */
  readonly hasToken: boolean
  /** Public manual-token entry page URL, when publicUrl is valid. */
  readonly entryUrl: string | null
  readonly error: LanServiceError | null
  /** Last sanitized log line from frpc (never includes the token). */
  readonly lastLog: string | null
  readonly pid: number | null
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
  /** Where this request came from; drives log visibility. */
  readonly viewer: LanViewerScope
  /** Logs are available only from the local machine or the LAN. */
  readonly logsViewable: boolean
  /** FRP remote-access state. */
  readonly remote: RemoteServiceState
}

/** Body accepted by POST /api/lan-service/config. */
export interface LanSettingsPatch {
  readonly enabled?: boolean
  /** One of `LanServiceState.addresses`, or an empty string for automatic selection. */
  readonly address?: string
  readonly remoteEnabled?: boolean
  readonly remoteServerAddr?: string
  readonly remoteServerPort?: number
  readonly remotePublicUrl?: string
  readonly remoteFrpcPath?: string
  /** New frps auth token; `null` clears the stored credential, omitted/empty keeps it. */
  readonly remoteToken?: string | null
}

/** Error body returned by the exact fetch routes. */
export interface LanApiError {
  readonly error: {
    readonly code: string
    readonly message: string
  }
}

/** One security-relevant FRP access / login event. Never contains tokens or cookies. */
export type RemoteAccessEvent =
  | 'portal_opened'
  | 'login_success'
  | 'login_failed'
  | 'rate_limited'
  | 'direct_login_success'
  | 'direct_login_failed'
  | 'direct_login_blocked'

export interface RemoteAccessLogEntry {
  readonly id: string
  /** ISO 8601 timestamp in UTC. */
  readonly at: string
  readonly sourceIp: string
  readonly host: string
  readonly event: RemoteAccessEvent
  /** Short reason such as `invalid_token`, never the token itself. */
  readonly detail?: string
}

export interface RemoteAccessLogsState {
  readonly viewable: boolean
  readonly entries: readonly RemoteAccessLogEntry[]
}
