/** Stable names shared by the Host and Client halves. */
export const PACKAGE_NAME = '@zjufishboy/dsh-lan-service' as const

/** Settings section, settings navigation entry, and locale namespace id. */
export const SECTION_ID = 'lan-service' as const

/** Settings page and locale namespace id. */
export const LOCALE_NAMESPACE = 'lanService' as const

/** Default TCP port of the LAN forwarding listener. */
export const DEFAULT_PORT = 3081 as const

/** Parameter-free entry path encoded in the QR code. */
export const ENTRY_PATH = '/lan/' as const

/** Exact Host Fetch routes (authenticated, owner-only). */
export const API_STATE_PATH = '/api/lan-service/state' as const
export const API_CONFIG_PATH = '/api/lan-service/config' as const
