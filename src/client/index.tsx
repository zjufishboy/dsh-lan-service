/** Client half: LAN settings, FRP remote access settings, public QR, and local-only login logs. */
import * as React from 'react'
import { en, zh, type LanLocaleKey } from './locale.ts'
import { QrCode } from './qr.tsx'
import { styles } from './styles.ts'
import {
  API_CONFIG_PATH,
  API_LOGS_CLEAR_PATH,
  API_LOGS_PATH,
  API_STATE_PATH,
  LOCALE_NAMESPACE,
  SECTION_ID,
} from '../shared/constants.ts'
import { isPrivateIPv4 } from '../shared/ip.ts'
import type {
  LanServiceState,
  LanSettingsPatch,
  RemoteAccessEvent,
  RemoteAccessLogEntry,
  RemoteAccessLogsState,
  RemoteServiceState,
} from '../shared/types.ts'

const h = React.createElement
const Fragment = React.Fragment

type Translate = (key: LanLocaleKey, params?: Record<string, string>) => string

interface SlotRegistrationOptions {
  readonly name: string
  readonly id: string
  readonly order?: number
  readonly label?: string | (() => string)
  readonly locale?: string
}

/** The slice of the DSH Client context used by this plugin. */
export interface ClientContext {
  effect(callback: () => () => void, label?: string): unknown
  readonly locale: {
    register(namespace: string, dictionaries: { readonly en: Record<string, string>; readonly zh: Record<string, string> }): () => void
    bind(namespace: string): Translate
  }
  readonly slots: {
    inject(slot: string, callback: () => unknown): () => void
    register(options: SlotRegistrationOptions, component: unknown): () => void
  }
}

interface LanServiceSettingsProps {
  readonly t: Translate
  readonly close?: () => void
}

interface LanServiceIconProps {
  readonly size?: number
  readonly active?: boolean
}

interface RemoteFormState {
  serverAddr: string
  serverPort: string
  publicUrl: string
  frpcPath: string
  token: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isRemoteState(value: unknown): value is RemoteServiceState {
  if (!isRecord(value)) return false
  return typeof value.enabled === 'boolean'
    && typeof value.running === 'boolean'
    && typeof value.connected === 'boolean'
    && typeof value.phase === 'string'
    && typeof value.writable === 'boolean'
    && typeof value.serverAddr === 'string'
    && typeof value.serverPort === 'number'
    && typeof value.publicUrl === 'string'
    && typeof value.frpcPath === 'string'
    && typeof value.hasToken === 'boolean'
    && (value.entryUrl === null || typeof value.entryUrl === 'string')
    && (value.error === null || isRecord(value.error))
}

function isLanServiceState(value: unknown): value is LanServiceState {
  if (!isRecord(value)) return false
  return typeof value.enabled === 'boolean'
    && typeof value.running === 'boolean'
    && typeof value.writable === 'boolean'
    && typeof value.port === 'number'
    && (typeof value.address === 'string' || value.address === null)
    && Array.isArray(value.addresses)
    && (typeof value.entryUrl === 'string' || value.entryUrl === null)
    && (typeof value.appUrl === 'string' || value.appUrl === null)
    && (value.error === null || isRecord(value.error))
    && (value.viewer === 'local' || value.viewer === 'lan' || value.viewer === 'remote')
    && typeof value.logsViewable === 'boolean'
    && isRemoteState(value.remote)
}

const REMOTE_LOG_EVENTS: readonly RemoteAccessEvent[] = [
  'portal_opened',
  'login_success',
  'login_failed',
  'rate_limited',
  'direct_login_success',
  'direct_login_failed',
  'direct_login_blocked',
]

function isAccessLogEntry(value: unknown): value is RemoteAccessLogEntry {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.at === 'string'
    && typeof value.sourceIp === 'string'
    && typeof value.host === 'string'
    && typeof value.event === 'string'
    && REMOTE_LOG_EVENTS.includes(value.event as RemoteAccessEvent)
    && (value.detail === undefined || typeof value.detail === 'string')
}

function apiUrl(path: string): string {
  return new URL(path.replace(/^\//u, ''), new URL('./', document.baseURI)).href
}

class LanRequestError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'LanRequestError'
    this.code = code
  }
}

async function readStateResponse(response: Response): Promise<LanServiceState> {
  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new LanRequestError('invalid_response', `HTTP ${response.status}`)
  }
  if (!response.ok) {
    const error = isRecord(body) && isRecord(body.error) ? body.error : null
    const code = error !== null && typeof error.code === 'string' ? error.code : 'request_failed'
    const message = error !== null && typeof error.message === 'string' ? error.message : `HTTP ${response.status}`
    throw new LanRequestError(code, message)
  }
  if (!isLanServiceState(body)) throw new LanRequestError('invalid_response', 'Unexpected state response')
  return body
}

async function fetchState(): Promise<LanServiceState> {
  const response = await fetch(apiUrl(API_STATE_PATH), {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { accept: 'application/json' },
  })
  return readStateResponse(response)
}

async function saveSettings(patch: LanSettingsPatch): Promise<LanServiceState> {
  const response = await fetch(apiUrl(API_CONFIG_PATH), {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify(patch),
  })
  return readStateResponse(response)
}

async function readLogsResponse(response: Response): Promise<RemoteAccessLogEntry[]> {
  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new LanRequestError('invalid_response', `HTTP ${response.status}`)
  }
  if (!response.ok) {
    const error = isRecord(body) && isRecord(body.error) ? body.error : null
    const message = error !== null && typeof error.message === 'string' ? error.message : `HTTP ${response.status}`
    throw new LanRequestError(error !== null && typeof error.code === 'string' ? error.code : 'logs_failed', message)
  }
  const state = body as Partial<RemoteAccessLogsState> | null
  if (!isRecord(state) || !Array.isArray(state.entries)) {
    throw new LanRequestError('invalid_response', 'Unexpected logs response')
  }
  return state.entries.filter(isAccessLogEntry)
}

async function fetchRemoteLogs(): Promise<RemoteAccessLogEntry[]> {
  const response = await fetch(apiUrl(API_LOGS_PATH), {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { accept: 'application/json' },
  })
  return readLogsResponse(response)
}

async function clearRemoteLogs(): Promise<RemoteAccessLogEntry[]> {
  const response = await fetch(apiUrl(API_LOGS_CLEAR_PATH), {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: '{}',
  })
  return readLogsResponse(response)
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

interface LanData {
  readonly state: LanServiceState | null
  readonly phase: 'loading' | 'ready' | 'error'
  readonly busy: boolean
  readonly actionError: string | null
  readonly pendingEnabled: boolean | null
  readonly pendingRemoteEnabled: boolean | null
  readonly reload: () => void
  readonly update: (patch: LanSettingsPatch) => Promise<LanServiceState | null>
}

function useLanData(): LanData {
  const [state, setState] = React.useState<LanServiceState | null>(null)
  const [phase, setPhase] = React.useState<'loading' | 'ready' | 'error'>('loading')
  const [busy, setBusy] = React.useState(false)
  const [actionError, setActionError] = React.useState<string | null>(null)
  const [pendingEnabled, setPendingEnabled] = React.useState<boolean | null>(null)
  const [pendingRemoteEnabled, setPendingRemoteEnabled] = React.useState<boolean | null>(null)
  const alive = React.useRef(true)

  React.useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])

  const reload = React.useCallback(() => {
    setPhase('loading')
    setActionError(null)
    setPendingEnabled(null)
    setPendingRemoteEnabled(null)
    void fetchState().then(
      (next) => {
        if (!alive.current) return
        setState(next)
        setPendingEnabled(null)
        setPendingRemoteEnabled(null)
        setPhase('ready')
      },
      () => {
        if (!alive.current) return
        setPendingEnabled(null)
        setPendingRemoteEnabled(null)
        setPhase('error')
      },
    )
  }, [])

  React.useEffect(() => { reload() }, [reload])

  const update = React.useCallback((patch: LanSettingsPatch): Promise<LanServiceState | null> => {
    setBusy(true)
    setActionError(null)
    if (patch.enabled !== undefined) setPendingEnabled(patch.enabled)
    if (patch.remoteEnabled !== undefined) setPendingRemoteEnabled(patch.remoteEnabled)
    return saveSettings(patch).then(
      (next) => {
        if (!alive.current) return null
        setState(next)
        setPendingEnabled(null)
        setPendingRemoteEnabled(null)
        setPhase('ready')
        return next
      },
      (error: unknown) => {
        if (!alive.current) return null
        setPendingEnabled(null)
        setPendingRemoteEnabled(null)
        setActionError(errorMessage(error))
        return null
      },
    ).finally(() => {
      if (alive.current) setBusy(false)
    })
  }, [])

  return { state, phase, busy, actionError, pendingEnabled, pendingRemoteEnabled, reload, update }
}

interface RemoteLogsData {
  readonly entries: readonly RemoteAccessLogEntry[]
  readonly phase: 'idle' | 'loading' | 'ready' | 'error'
  readonly reload: () => void
  readonly clear: () => void
}

function useRemoteLogs(viewable: boolean): RemoteLogsData {
  const [entries, setEntries] = React.useState<readonly RemoteAccessLogEntry[]>([])
  const [phase, setPhase] = React.useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const alive = React.useRef(true)
  React.useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])

  const reload = React.useCallback(() => {
    if (!viewable) {
      setEntries([])
      setPhase('idle')
      return
    }
    setPhase('loading')
    void fetchRemoteLogs().then(
      (next) => {
        if (!alive.current) return
        setEntries(next)
        setPhase('ready')
      },
      () => { if (alive.current) setPhase('error') },
    )
  }, [viewable])

  const clear = React.useCallback(() => {
    if (!viewable) return
    setPhase('loading')
    void clearRemoteLogs().then(
      (next) => {
        if (!alive.current) return
        setEntries(next)
        setPhase('ready')
      },
      () => { if (alive.current) setPhase('error') },
    )
  }, [viewable])

  React.useEffect(() => { reload() }, [reload])
  return { entries, phase, reload, clear }
}

function errorCopy(t: Translate, state: LanServiceState): string {
  const error = state.error
  const key = error?.code === 'unsupported-upstream-tls'
    || error?.code === 'no-lan-address'
    || error?.code === 'listen-failed'
    || error?.code === 'invalid-config'
    || error?.code === 'internal'
    ? error.code
    : 'internal'
  return t(key, { port: String(state.port) })
}

function remoteErrorCopy(t: Translate, remote: RemoteServiceState, port: number): string {
  const code = remote.error?.code
  if (code !== undefined && Object.prototype.hasOwnProperty.call(en, code)) {
    return t(code as LanLocaleKey, { port: String(port) })
  }
  return t('frpc-start-failed')
}

const LOG_EVENT_KEYS: Record<RemoteAccessEvent, LanLocaleKey> = {
  portal_opened: 'logEventPortalOpened',
  login_success: 'logEventLoginSuccess',
  login_failed: 'logEventLoginFailed',
  rate_limited: 'logEventRateLimited',
  direct_login_success: 'logEventDirectLoginSuccess',
  direct_login_failed: 'logEventDirectLoginFailed',
  direct_login_blocked: 'logEventDirectLoginBlocked',
}

function eventTone(event: RemoteAccessEvent): 'neutral' | 'success' | 'warning' | 'error' {
  if (event === 'login_success' || event === 'direct_login_success') return 'success'
  if (event === 'rate_limited') return 'warning'
  if (event === 'login_failed' || event === 'direct_login_failed' || event === 'direct_login_blocked') return 'error'
  return 'neutral'
}

function formatLogTime(at: string): string {
  const date = new Date(at)
  return Number.isNaN(date.getTime()) ? at : date.toLocaleString()
}

function remoteBadge(t: Translate, enabled: boolean, phase: RemoteServiceState['phase']): string {
  if (!enabled) return t('statusOff')
  if (phase === 'connected') return t('remoteConnected')
  if (phase === 'error') return t('statusFailed')
  return t('remoteConnecting')
}

function remoteFormFromState(state: LanServiceState): RemoteFormState {
  return {
    serverAddr: state.remote.serverAddr,
    serverPort: String(state.remote.serverPort),
    publicUrl: state.remote.publicUrl,
    frpcPath: state.remote.frpcPath,
    token: '',
  }
}

/** LAN service and FRP remote access settings. */
export function LanServiceSettings({ t }: LanServiceSettingsProps): React.ReactElement {
  const {
    state, phase, busy, actionError, pendingEnabled, pendingRemoteEnabled, reload, update,
  } = useLanData()
  const logsViewable = state?.logsViewable === true
  const logs = useRemoteLogs(logsViewable)
  const effectiveEnabled = pendingEnabled ?? state?.enabled ?? false
  const effectiveRemoteEnabled = pendingRemoteEnabled ?? state?.remote.enabled ?? false
  const [remoteForm, setRemoteForm] = React.useState<RemoteFormState>({
    serverAddr: '', serverPort: '7000', publicUrl: '', frpcPath: '', token: '',
  })
  const initialized = React.useRef(false)

  React.useEffect(() => {
    if (state === null || initialized.current) return
    initialized.current = true
    setRemoteForm(remoteFormFromState(state))
  }, [state])

  React.useEffect(() => {
    if (state === null || !state.remote.enabled || state.remote.phase !== 'starting') return
    const timer = setInterval(() => { reload() }, 2000)
    return () => { clearInterval(timer) }
  }, [state?.remote.enabled, state?.remote.phase, reload])

  let lanBadge: string | null = null
  if (state !== null) {
    if (!effectiveEnabled) lanBadge = t('statusOff')
    else if (state.running) lanBadge = t('statusOn')
    else if (state.error !== null && pendingEnabled === null) lanBadge = t('statusFailed')
    else lanBadge = t('statusStarting')
  }
  const lanBadgeError = state?.error !== null && state?.error !== undefined && effectiveEnabled && pendingEnabled === null
  const remoteBadgeText = state === null ? null : remoteBadge(t, effectiveRemoteEnabled, state.remote.phase)
  const remoteBadgeError = state?.remote.error !== null && state?.remote.error !== undefined
    && effectiveRemoteEnabled && pendingRemoteEnabled === null

  const syncForm = (next: LanServiceState): void => { setRemoteForm(remoteFormFromState(next)) }

  const buildRemotePatch = (enabledOverride?: boolean): LanSettingsPatch => {
    const parsedPort = Number(remoteForm.serverPort)
    return {
      ...(enabledOverride === undefined ? {} : { remoteEnabled: enabledOverride }),
      remoteServerAddr: remoteForm.serverAddr.trim(),
      remoteServerPort: Number.isFinite(parsedPort) ? parsedPort : 0,
      remotePublicUrl: remoteForm.publicUrl.trim(),
      remoteFrpcPath: remoteForm.frpcPath.trim(),
      ...(remoteForm.token.trim() === '' ? {} : { remoteToken: remoteForm.token.trim() }),
    }
  }

  const saveRemote = (enabledOverride?: boolean): void => {
    void update(buildRemotePatch(enabledOverride)).then((next) => { if (next !== null) syncForm(next) })
  }

  const clearToken = (): void => {
    void update({ remoteToken: null }).then((next) => { if (next !== null) setRemoteForm(previous => ({ ...previous, token: '' })) })
  }

  const retryRemote = (): void => {
    if (state === null) return
    void update({ remoteEnabled: state.remote.enabled })
  }

  const clearLogs = (): void => { logs.clear() }

  return (
    <section className="dsh-lan-section" aria-labelledby="dsh-lan-title">
      <style>{styles}</style>
      <header className="dsh-lan-header">
        <h2 className="dsh-lan-title" id="dsh-lan-title">{t('title')}</h2>
        {lanBadge !== null && (
          <span
            className={`dsh-lan-badge${lanBadgeError ? ' dsh-lan-badge-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {lanBadge}
          </span>
        )}
      </header>
      <p className="dsh-lan-intro">{t('intro')}</p>
      {state === null && phase === 'loading' && (
        <p className="dsh-lan-loading" role="status">
          <span className="dsh-lan-spinner" aria-hidden="true" />
          {t('loading')}
        </p>
      )}
      {state === null && phase === 'error' && (
        <div className="dsh-lan-alert" role="alert">
          <span className="dsh-lan-alert-title">{t('loadFailed')}</span>
          <button type="button" className="dsh-lan-retry" onClick={reload}>{t('retry')}</button>
        </div>
      )}
      {state !== null && (
        <>
          {!state.writable && <p className="dsh-lan-alert" role="status">{t('notWritable')}</p>}
          {actionError !== null && (
            <div className="dsh-lan-alert" role="alert">
              <span className="dsh-lan-alert-title">{t('saveFailed')}</span>
              <details className="dsh-lan-details">
                <summary>{t('technicalDetails')}</summary>
                <span className="dsh-lan-detail">{actionError}</span>
              </details>
            </div>
          )}

          <div className="dsh-lan-card">
            <div className="dsh-lan-toggle-row">
              <label className="dsh-lan-toggle" htmlFor="dsh-lan-enabled">
                <input
                  className="dsh-lan-checkbox"
                  id="dsh-lan-enabled"
                  type="checkbox"
                  checked={effectiveEnabled}
                  disabled={busy || !state.writable}
                  onChange={(event) => { void update({ enabled: event.target.checked }) }}
                  aria-describedby="dsh-lan-enable-hint"
                />
                <span className="dsh-lan-toggle-label">{t('enableLabel')}</span>
              </label>
              {busy && (
                <span className="dsh-lan-busy" role="status">
                  <span className="dsh-lan-spinner" aria-hidden="true" />
                  {t('updating')}
                </span>
              )}
            </div>
            <p className="dsh-lan-toggle-hint" id="dsh-lan-enable-hint">{t('enableHint')}</p>
            {effectiveEnabled && (
              <div className="dsh-lan-body">
                {state.addresses.length > 1 && state.writable && (
                  <label className="dsh-lan-field">
                    <span>{t('addressLabel')}</span>
                    <select
                      className="dsh-lan-select"
                      value={state.address ?? ''}
                      disabled={busy}
                      onChange={(event) => { void update({ address: event.target.value }) }}
                      aria-describedby="dsh-lan-address-hint"
                    >
                      {state.addresses.map(address => (
                        <option key={address} value={address}>
                          {isPrivateIPv4(address) ? address : `${address} · ${t('notPrivateSuffix')}`}
                        </option>
                      ))}
                    </select>
                    <span className="dsh-lan-muted" id="dsh-lan-address-hint">{t('addressHint')}</span>
                  </label>
                )}
                {state.address !== null && !isPrivateIPv4(state.address) && (
                  <p className="dsh-lan-caution" role="status">{t('nonPrivateWarning')}</p>
                )}
                {state.error !== null && (
                  <div className="dsh-lan-alert" role="alert">
                    <span className="dsh-lan-alert-title">{errorCopy(t, state)}</span>
                    {state.error.detail !== undefined && state.error.detail !== '' && (
                      <details className="dsh-lan-details">
                        <summary>{t('technicalDetails')}</summary>
                        <span className="dsh-lan-detail">{state.error.detail}</span>
                      </details>
                    )}
                    {state.writable && (
                      <button type="button" className="dsh-lan-retry" disabled={busy} onClick={() => { void update({ enabled: state.enabled }) }}>
                        {t('retry')}
                      </button>
                    )}
                  </div>
                )}
                {state.enabled && !state.running && state.error === null && (
                  <p className="dsh-lan-loading" role="status">
                    <span className="dsh-lan-spinner" aria-hidden="true" />
                    {t('starting')}
                  </p>
                )}
                {state.running && state.entryUrl !== null && (
                  <div className="dsh-lan-qr-card">
                    <h3 className="dsh-lan-subtitle">{t('scanTitle')}</h3>
                    <p className="dsh-lan-muted">{t('scanHint')}</p>
                    <div className="dsh-lan-qr-frame">
                      <QrCode value={state.entryUrl} label={t('qrAlt')} />
                    </div>
                    <div className="dsh-lan-url">
                      <span className="dsh-lan-url-label">{t('entryUrl')}</span>
                      <code className="dsh-lan-url-code">{state.entryUrl}</code>
                    </div>
                    <a className="dsh-lan-open" href={state.entryUrl} target="_blank" rel="noreferrer">
                      {t('openEntry')}
                    </a>
                    <p className="dsh-lan-note">{t('afterScan')}</p>
                    <p className="dsh-lan-note">{t('firewallHint', { port: String(state.port) })}</p>
                    <p className="dsh-lan-warning">{t('securityNote')}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <section className="dsh-lan-subsection" aria-labelledby="dsh-lan-remote-title">
            <header className="dsh-lan-header">
              <h3 className="dsh-lan-remote-title" id="dsh-lan-remote-title">{t('remoteTitle')}</h3>
              {remoteBadgeText !== null && (
                <span
                  className={`dsh-lan-badge${remoteBadgeError ? ' dsh-lan-badge-error' : ''}`}
                  role="status"
                  aria-live="polite"
                >
                  {remoteBadgeText}
                </span>
              )}
            </header>
            <p className="dsh-lan-intro">{t('remoteIntro')}</p>
            <div className="dsh-lan-card">
              <div className="dsh-lan-toggle-row">
                <label className="dsh-lan-toggle" htmlFor="dsh-lan-remote-enabled">
                  <input
                    className="dsh-lan-checkbox"
                    id="dsh-lan-remote-enabled"
                    type="checkbox"
                    checked={effectiveRemoteEnabled}
                    disabled={busy || !state.writable}
                    onChange={(event) => { saveRemote(event.target.checked) }}
                    aria-describedby="dsh-lan-remote-enable-hint"
                  />
                  <span className="dsh-lan-toggle-label">{t('remoteEnableLabel')}</span>
                </label>
                {busy && (
                  <span className="dsh-lan-busy" role="status">
                    <span className="dsh-lan-spinner" aria-hidden="true" />
                    {t('updating')}
                  </span>
                )}
              </div>
              <p className="dsh-lan-toggle-hint" id="dsh-lan-remote-enable-hint">{t('remoteEnableHint')}</p>
              {effectiveRemoteEnabled && state.remote.phase === 'starting' && pendingRemoteEnabled === null && (
                <p className="dsh-lan-loading" role="status">
                  <span className="dsh-lan-spinner" aria-hidden="true" />
                  {t('remoteConnecting')}
                </p>
              )}
              {state.remote.error !== null && (
                <div className="dsh-lan-alert" role="alert">
                  <span className="dsh-lan-alert-title">{remoteErrorCopy(t, state.remote, state.port)}</span>
                  {state.remote.error.detail !== undefined && state.remote.error.detail !== '' && (
                    <details className="dsh-lan-details">
                      <summary>{t('technicalDetails')}</summary>
                      <span className="dsh-lan-detail">{state.remote.error.detail}</span>
                    </details>
                  )}
                  {state.remote.lastLog !== null && (
                    <details className="dsh-lan-details">
                      <summary>{t('technicalDetails')} · frpc</summary>
                      <span className="dsh-lan-detail">{state.remote.lastLog}</span>
                    </details>
                  )}
                  {state.writable && (
                    <button type="button" className="dsh-lan-retry" disabled={busy} onClick={retryRemote}>{t('retry')}</button>
                  )}
                </div>
              )}
              <div className="dsh-lan-form">
                <label className="dsh-lan-field">
                  <span>{t('remoteServerAddrLabel')}</span>
                  <input
                    className="dsh-lan-input"
                    type="text"
                    value={remoteForm.serverAddr}
                    disabled={busy || !state.writable}
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(event) => { setRemoteForm(previous => ({ ...previous, serverAddr: event.target.value })) }}
                  />
                </label>
                <label className="dsh-lan-field">
                  <span>{t('remoteServerPortLabel')}</span>
                  <input
                    className="dsh-lan-input dsh-lan-input-short"
                    type="number"
                    min={1}
                    max={65535}
                    step={1}
                    value={remoteForm.serverPort}
                    disabled={busy || !state.writable}
                    onChange={(event) => { setRemoteForm(previous => ({ ...previous, serverPort: event.target.value })) }}
                  />
                </label>
                <label className="dsh-lan-field">
                  <span>{t('remotePublicUrlLabel')}</span>
                  <input
                    className="dsh-lan-input"
                    type="url"
                    inputMode="url"
                    value={remoteForm.publicUrl}
                    placeholder="https://dsh.example.com"
                    disabled={busy || !state.writable}
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(event) => { setRemoteForm(previous => ({ ...previous, publicUrl: event.target.value })) }}
                    aria-describedby="dsh-lan-remote-public-url-hint"
                  />
                  <span className="dsh-lan-muted" id="dsh-lan-remote-public-url-hint">{t('remotePublicUrlHint')}</span>
                </label>
                <label className="dsh-lan-field">
                  <span>{t('remoteTokenLabel')}</span>
                  <input
                    className="dsh-lan-input"
                    type="password"
                    value={remoteForm.token}
                    placeholder={state.remote.hasToken ? t('remoteTokenPlaceholderKeep') : t('remoteTokenPlaceholderNew')}
                    disabled={busy || !state.writable}
                    spellCheck={false}
                    autoComplete="new-password"
                    onChange={(event) => { setRemoteForm(previous => ({ ...previous, token: event.target.value })) }}
                    aria-describedby="dsh-lan-remote-token-hint"
                  />
                  <span className="dsh-lan-muted" id="dsh-lan-remote-token-hint">{t('remoteTokenHint')}</span>
                </label>
                <label className="dsh-lan-field">
                  <span>{t('remoteFrpcPathLabel')}</span>
                  <input
                    className="dsh-lan-input"
                    type="text"
                    value={remoteForm.frpcPath}
                    disabled={busy || !state.writable}
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(event) => { setRemoteForm(previous => ({ ...previous, frpcPath: event.target.value })) }}
                    aria-describedby="dsh-lan-remote-frpc-path-hint"
                  />
                  <span className="dsh-lan-muted" id="dsh-lan-remote-frpc-path-hint">{t('remoteFrpcPathHint')}</span>
                </label>
              </div>
              <div className="dsh-lan-actions">
                <button
                  type="button"
                  className="dsh-lan-button"
                  disabled={busy || !state.writable}
                  onClick={() => { saveRemote(undefined) }}
                >
                  {t('saveRemote')}
                </button>
                {state.remote.hasToken && (
                  <button
                    type="button"
                    className="dsh-lan-retry"
                    disabled={busy || !state.writable}
                    onClick={clearToken}
                  >
                    {t('clearToken')}
                  </button>
                )}
              </div>
              {effectiveRemoteEnabled && state.remote.connected && state.remote.entryUrl !== null && (
                <div className="dsh-lan-qr-card">
                  <h4 className="dsh-lan-subtitle">{t('remoteScanTitle')}</h4>
                  <p className="dsh-lan-muted">{t('remoteScanHint')}</p>
                  <div className="dsh-lan-qr-frame">
                    <QrCode value={state.remote.entryUrl} label={t('remoteQrAlt')} />
                  </div>
                  <div className="dsh-lan-url">
                    <span className="dsh-lan-url-label">{t('remoteEntryLabel')}</span>
                    <code className="dsh-lan-url-code">{state.remote.entryUrl}</code>
                  </div>
                  <a className="dsh-lan-open" href={state.remote.entryUrl} target="_blank" rel="noreferrer">
                    {t('openEntry')}
                  </a>
                  <p className="dsh-lan-note">{t('remoteDirectNote')}</p>
                </div>
              )}
            </div>
            {!state.logsViewable && <p className="dsh-lan-muted">{t('remoteLogsHidden')}</p>}
            {state.logsViewable && (
              <div className="dsh-lan-card">
                <div className="dsh-lan-logs-header">
                  <div className="dsh-lan-logs-heading">
                    <h4 className="dsh-lan-subtitle">{t('remoteLogsTitle')}</h4>
                    <p className="dsh-lan-muted">{t('remoteLogsHint')}</p>
                  </div>
                  <div className="dsh-lan-log-actions">
                    <button type="button" className="dsh-lan-retry" disabled={logs.phase === 'loading'} onClick={logs.reload}>
                      {t('logsRefresh')}
                    </button>
                    {logs.entries.length > 0 && (
                      <button type="button" className="dsh-lan-retry" disabled={logs.phase === 'loading'} onClick={clearLogs}>
                        {t('logsClear')}
                      </button>
                    )}
                  </div>
                </div>
                {logs.phase === 'loading' && logs.entries.length === 0 && (
                  <p className="dsh-lan-loading" role="status">
                    <span className="dsh-lan-spinner" aria-hidden="true" />
                    {t('logsLoading')}
                  </p>
                )}
                {logs.phase === 'error' && <p className="dsh-lan-alert" role="alert">{t('logsError')}</p>}
                {logs.phase === 'ready' && logs.entries.length === 0 && (
                  <p className="dsh-lan-muted">{t('logsEmpty')}</p>
                )}
                {logs.entries.length > 0 && (
                  <div className="dsh-lan-log-list">
                    <div className="dsh-lan-log-row dsh-lan-log-head" aria-hidden="true">
                      <span>{t('logColumnTime')}</span>
                      <span>{t('logColumnSource')}</span>
                      <span>{t('logColumnEvent')}</span>
                    </div>
                    {logs.entries.map(entry => (
                      <div className="dsh-lan-log-row" key={entry.id}>
                        <span className="dsh-lan-log-time">{formatLogTime(entry.at)}</span>
                        <code className="dsh-lan-log-ip">{entry.sourceIp}</code>
                        <span className={`dsh-lan-log-event dsh-lan-log-event-${eventTone(entry.event)}`}>
                          {t(LOG_EVENT_KEYS[entry.event])}
                        </span>
                        {entry.detail !== undefined && <span className="dsh-lan-log-detail">{entry.detail}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </section>
  )
}

/** Settings navigation icon. Uses currentColor so the shell's active state applies. */
export function LanServiceIcon({ size = 18, active = false }: LanServiceIconProps): React.ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="12" rx="2.5" />
      <path d="M8 20h8M12 16v4" />
      <path d="M8.2 10.2c1.1-1.1 2.4-1.6 3.8-1.6s2.7.5 3.8 1.6" />
      <circle cx="12" cy="11.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export const inject = ['slots', 'locale'] as const

/**
 * Register the locale dictionaries, the LAN service settings section, and its
 * navigation icon. All registrations are owned by this plugin's effects.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(LOCALE_NAMESPACE, { en, zh }), 'lan-service: locale dictionaries')
  const t = ctx.locale.bind(LOCALE_NAMESPACE)
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: SECTION_ID,
    order: 26,
    label: () => t('nav'),
    locale: LOCALE_NAMESPACE,
  }, LanServiceSettings))
  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: SECTION_ID,
  }, LanServiceIcon))
}
