/**
 * The small part of the running DSH Host API this plugin consumes. These
 * declarations mirror the public contracts of the installed DSH 0.3 release;
 * they are type-only and add no runtime dependency on shipped packages.
 */
import type { HeaderSource } from './trust.ts'

export interface WebEntryUrl {
  readonly label: string
  readonly url: string
  readonly open: boolean
}

export interface WebAuthRequest {
  readonly headers: HeaderSource
  readonly method?: string | undefined
  readonly url: URL
  readonly transport: 'http' | 'upgrade'
  readonly signal?: AbortSignal | undefined
  readonly socket?: { readonly destroyed: boolean } | undefined
}

export type WebAuthPolicy = 'anonymous' | 'required' | 'deny'

export type WebAdmission =
  | { readonly kind: 'allow'; readonly peer?: unknown }
  | { readonly kind: 'deny'; readonly status: 401 | 403 | 503 }

export interface ConnectionTrustRequest {
  readonly headers: HeaderSource
  readonly signal?: AbortSignal | undefined
  readonly socket?: { readonly destroyed: boolean } | undefined
  readonly method?: string | undefined
  readonly url?: string | undefined
}

export type PeerAdmission =
  | { readonly peer: unknown }
  | { readonly rejection: 401 | 403 | 503 }

export interface ConnectionAuthenticationLike {
  authenticate(request: ConnectionTrustRequest): PeerAdmission
}

export interface FetchRoute {
  readonly path: string
  readonly methods: readonly ('GET' | 'HEAD' | 'POST')[]
  readonly requestBody: 'buffered' | 'streaming'
  readonly fetch: (request: Request) => Promise<Response> | Response
}

export interface ConnectionLike {
  readonly authentication: ConnectionAuthenticationLike
  readonly fetch: {
    register(route: FetchRoute): () => Promise<void> | void
  }
}

export interface WebServerLike {
  getOrigin(): string
}

export interface ConfigEditorLike {
  entries(): readonly unknown[]
  edit(
    entry: unknown,
    change: (current: Record<string, unknown>, inherited: Record<string, unknown>) => Record<string, unknown>,
  ): Promise<void>
}

/** Services read from the Host context by this plugin. */
export interface HostServices {
  readonly webServer: WebServerLike
  readonly connection: ConnectionLike
}

declare module '@deepseek-ai/cordis' {
  interface Events {
    /** Admit a matched WebServer request; the first returned decision wins. */
    'webserver/authorize'(request: WebAuthRequest, policy: WebAuthPolicy): WebAdmission | undefined
    /** Collect entry URLs contributed by login providers such as the Token plugin. */
    'webserver/entry-url'(baseUrl: string, entries: WebEntryUrl[]): void
    /** A volatile Config field was committed into the running plugin in place. */
    'loader/volatile-update'(paths: readonly (readonly string[])[]): void
  }
}
