/** Managed local frpc child process for the FRP remote-access mode. */
import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { LanServiceError, RemoteConnectionPhase } from '../shared/types.ts'
import { FRP_PROXY_NAME } from '../shared/constants.ts'

export interface FrpcStartOptions {
  readonly binaryPath: string
  readonly serverAddr: string
  readonly serverPort: number
  /** Hostname part only; frps matches HTTP vhosts by this value. */
  readonly publicHostname: string
  readonly localPort: number
  readonly token: string
}

export interface FrpcStatusSnapshot {
  readonly running: boolean
  readonly connected: boolean
  readonly phase: RemoteConnectionPhase
  readonly error: LanServiceError | null
  readonly lastLog: string | null
  readonly pid: number | null
}

const ANSI = /\u001B\[[0-?]*[ -/]*[@-~]/gu
const CONNECT_TIMEOUT_MS = 8000

function safeLine(line: string, token: string): string {
  const stripped = line.replace(ANSI, '').replace(/\r/gu, '').trim()
  const redacted = token === '' ? stripped : stripped.replaceAll(token, '***')
  return redacted.length > 500 ? `${redacted.slice(0, 500)}…` : redacted
}

/** One frpc process. `start` resolves when connected, failed, or after a bounded wait. */
export class FrpcManager {
  private child: ChildProcess | null = null
  private phase: RemoteConnectionPhase = 'off'
  private connected = false
  private error: LanServiceError | null = null
  private lastLog: string | null = null
  private stopping = false
  private generation = 0
  private token = ''
  private waiters: Array<() => void> = []
  private readonly configPath: string
  private readonly dataDir: string

  constructor(dataDir: string) {
    this.dataDir = dataDir
    this.configPath = join(dataDir, 'frpc.runtime.toml')
  }

  /** Current process/connection status snapshot. */
  status(): FrpcStatusSnapshot {
    const running = this.child !== null && this.child.exitCode === null
    return {
      running,
      connected: running && this.connected,
      phase: this.phase,
      error: this.error,
      lastLog: this.lastLog,
      pid: running ? this.child?.pid ?? null : null,
    }
  }

  /**
   * Spawn frpc with a generated native TOML config. The config file is local,
   * user-only where the OS supports POSIX modes, removed on stop, and never
   * contains any DSH launch token (only the frps auth token).
   */
  async start(options: FrpcStartOptions): Promise<void> {
    await this.stop()
    this.generation += 1
    const generation = this.generation
    this.stopping = false
    this.connected = false
    this.error = null
    this.lastLog = null
    this.token = options.token
    this.phase = 'starting'

    if (!existsSync(options.binaryPath)) {
      this.fail(generation, 'frpc-missing', `frpc was not found at ${options.binaryPath}`)
      return
    }

    try {
      mkdirSync(this.dataDir, { recursive: true })
      writeFileSync(this.configPath, this.buildConfig(options), { encoding: 'utf8', mode: 0o600 })
      try { chmodSync(this.configPath, 0o600) } catch { /* best-effort on Windows */ }
    } catch (error) {
      this.fail(generation, 'frpc-start-failed', error instanceof Error ? error.message : String(error))
      return
    }

    let child: ChildProcess
    try {
      child = spawn(options.binaryPath, ['-c', this.configPath], {
        cwd: this.dataDir,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (error) {
      this.fail(generation, 'frpc-start-failed', error instanceof Error ? error.message : String(error))
      return
    }
    this.child = child
    const onData = (chunk: Buffer | string): void => {
      if (generation !== this.generation) return
      for (const raw of chunk.toString().split(/\r?\n/u)) {
        const line = safeLine(raw, this.token)
        if (line === '') continue
        this.lastLog = line
        if (line.includes('start proxy success')) {
          this.connected = true
          this.phase = 'connected'
          this.error = null
          this.notify()
        }
      }
    }
    child.stdout?.on('data', onData)
    child.stderr?.on('data', onData)
    child.on('error', (error) => {
      if (generation === this.generation) this.fail(generation, 'frpc-start-failed', error.message)
    })
    child.on('exit', (code, signal) => {
      if (generation !== this.generation) return
      if (this.child === child) this.child = null
      this.connected = false
      if (this.stopping) {
        this.phase = 'off'
        this.error = null
      } else {
        this.phase = 'error'
        this.error = {
          code: 'frpc-exited',
          detail: `frpc exited (${code === null ? 'signal ' + String(signal) : 'code ' + String(code)})${this.lastLog === null ? '' : `: ${this.lastLog}`}`,
        }
      }
      this.notify()
    })

    await new Promise<void>((resolve) => {
      if (this.phase !== 'starting') { resolve(); return }
      const timer = setTimeout(() => {
        if (generation === this.generation && this.phase === 'starting') {
          this.phase = 'error'
          this.error = {
            code: 'frpc-timeout',
            detail: `frpc did not report a successful connection within ${CONNECT_TIMEOUT_MS} ms`,
          }
          this.notify()
        }
      }, CONNECT_TIMEOUT_MS)
      this.waiters.push(() => {
        clearTimeout(timer)
        resolve()
      })
    })
  }

  /** Stop the child, wait briefly, and remove the generated config containing the token. */
  async stop(): Promise<void> {
    this.generation += 1
    this.stopping = true
    this.connected = false
    this.notify()
    const child = this.child
    this.child = null
    this.phase = 'off'
    this.error = null
    this.lastLog = null
    this.token = ''
    if (child !== null && child.exitCode === null) {
      const exited = new Promise<void>((resolve) => { child.once('exit', () => { resolve() }) })
      try { child.kill() } catch { /* already gone */ }
      await Promise.race([
        exited,
        new Promise<void>((resolve) => { setTimeout(resolve, 2000) }),
      ])
      if (child.exitCode === null) {
        try { child.kill('SIGKILL') } catch { /* ignore */ }
      }
    }
    try { rmSync(this.configPath, { force: true }) } catch { /* ignore */ }
  }

  /** Reset the child reference after a wait-timeout; used by the lifecycle disposer. */
  private fail(generation: number, code: string, detail: string): void {
    if (generation !== this.generation) return
    this.phase = 'error'
    this.error = { code, detail }
    this.notify()
  }

  private notify(): void {
    const waiters = this.waiters
    this.waiters = []
    for (const waiter of waiters) waiter()
  }

  private buildConfig(options: FrpcStartOptions): string {
    const q = (value: string): string => JSON.stringify(value)
    return [
      `serverAddr = ${q(options.serverAddr)}`,
      `serverPort = ${String(options.serverPort)}`,
      'auth.method = "token"',
      `auth.token = ${q(options.token)}`,
      'transport.tls.enable = true',
      'log.to = "console"',
      'log.level = "info"',
      '',
      '[[proxies]]',
      `name = ${q(FRP_PROXY_NAME)}`,
      'type = "http"',
      'localIP = "127.0.0.1"',
      `localPort = ${String(options.localPort)}`,
      `customDomains = [${q(options.publicHostname)}]`,
      '',
    ].join('\n')
  }
}
