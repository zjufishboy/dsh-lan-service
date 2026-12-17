/** Client half: the LAN service settings section, checkbox, and QR code. */
import * as React from 'react'
import { en, zh, type LanLocaleKey } from './locale.ts'
import { QrCode } from './qr.tsx'
import { styles } from './styles.ts'
import {
  API_CONFIG_PATH,
  API_STATE_PATH,
  LOCALE_NAMESPACE,
  SECTION_ID,
} from '../shared/constants.ts'
import { isPrivateIPv4 } from '../shared/ip.ts'
import type { LanServiceState, LanSettingsPatch } from '../shared/types.ts'

const h = React.createElement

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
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

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

interface LanData {
  readonly state: LanServiceState | null
  readonly phase: 'loading' | 'ready' | 'error'
  readonly busy: boolean
  readonly actionError: string | null
  readonly pendingEnabled: boolean | null
  readonly reload: () => void
  readonly update: (patch: LanSettingsPatch) => void
}

function useLanData(): LanData {
  const [state, setState] = React.useState<LanServiceState | null>(null)
  const [phase, setPhase] = React.useState<'loading' | 'ready' | 'error'>('loading')
  const [busy, setBusy] = React.useState(false)
  const [actionError, setActionError] = React.useState<string | null>(null)
  const [pendingEnabled, setPendingEnabled] = React.useState<boolean | null>(null)
  const alive = React.useRef(true)

  React.useEffect(() => {
    alive.current = true
    return () => { alive.current = false }
  }, [])

  const reload = React.useCallback(() => {
    setPhase('loading')
    setActionError(null)
    setPendingEnabled(null)
    void fetchState().then(
      (next) => {
        if (!alive.current) return
        setState(next)
        setPendingEnabled(null)
        setPhase('ready')
      },
      () => {
        if (!alive.current) return
        setPendingEnabled(null)
        setPhase('error')
      },
    )
  }, [])

  React.useEffect(() => { reload() }, [reload])

  const update = React.useCallback((patch: LanSettingsPatch) => {
    setBusy(true)
    setActionError(null)
    if (patch.enabled !== undefined) setPendingEnabled(patch.enabled)
    void saveSettings(patch).then(
      (next) => {
        if (!alive.current) return
        setState(next)
        setPendingEnabled(null)
        setPhase('ready')
      },
      (error: unknown) => {
        if (!alive.current) return
        setPendingEnabled(null)
        setActionError(errorMessage(error))
      },
    ).finally(() => {
      if (alive.current) setBusy(false)
    })
  }, [])

  return { state, phase, busy, actionError, pendingEnabled, reload, update }
}

function errorCopy(t: Translate, state: LanServiceState): string {
  const key = state.error?.code === 'unsupported-upstream-tls'
    || state.error?.code === 'no-lan-address'
    || state.error?.code === 'listen-failed'
    || state.error?.code === 'invalid-config'
    || state.error?.code === 'internal'
    ? state.error.code
    : 'internal'
  return t(key, { port: String(state.port) })
}

/** LAN service settings: one checkbox, and the QR entry code when access is on. */
export function LanServiceSettings({ t }: LanServiceSettingsProps): React.ReactElement {
  const { state, phase, busy, actionError, pendingEnabled, reload, update } = useLanData()
  const effectiveEnabled = pendingEnabled ?? state?.enabled ?? false
  let badge: string | null = null
  if (state !== null) {
    if (!effectiveEnabled) badge = t('statusOff')
    else if (state.running) badge = t('statusOn')
    else if (state.error !== null && pendingEnabled === null) badge = t('statusFailed')
    else badge = t('statusStarting')
  }
  const badgeError = state?.error !== null && state?.error !== undefined && effectiveEnabled && pendingEnabled === null
  return (
    <section className="dsh-lan-section" aria-labelledby="dsh-lan-title">
      <style>{styles}</style>
      <header className="dsh-lan-header">
        <h2 className="dsh-lan-title" id="dsh-lan-title">{t('title')}</h2>
        {badge !== null && (
          <span
            className={`dsh-lan-badge${badgeError ? ' dsh-lan-badge-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {badge}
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
        <div className="dsh-lan-card">
          <div className="dsh-lan-toggle-row">
            <label className="dsh-lan-toggle" htmlFor="dsh-lan-enabled">
              <input
                className="dsh-lan-checkbox"
                id="dsh-lan-enabled"
                type="checkbox"
                checked={effectiveEnabled}
                disabled={busy || !state.writable}
                onChange={(event) => { update({ enabled: event.target.checked }) }}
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
          {effectiveEnabled && (
            <div className="dsh-lan-body">
              {state.addresses.length > 1 && state.writable && (
                <label className="dsh-lan-field">
                  <span>{t('addressLabel')}</span>
                  <select
                    className="dsh-lan-select"
                    value={state.address ?? ''}
                    disabled={busy}
                    onChange={(event) => { update({ address: event.target.value }) }}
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
                    <button
                      type="button"
                      className="dsh-lan-retry"
                      disabled={busy}
                      onClick={() => { update({ enabled: state.enabled }) }}
                    >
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
