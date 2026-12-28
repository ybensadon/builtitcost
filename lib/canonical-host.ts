/**
 * Send visitors and bots that hit the Render hostname to the canonical site.
 * Health checks stay on the Render host so deploys keep getting HTTP 200.
 *
 * Host parsing matches Next.js: first hop of x-forwarded-host, else host.
 * The redirect target is always https://builditcost.com, never a header value.
 */

export const CANONICAL_ORIGIN = "https://builditcost.com"
export const CANONICAL_HOST = "builditcost.com"
export const WWW_HOST = "www.builditcost.com"
export const RENDER_HOST = "builditcost.onrender.com"
export const HEALTH_CHECK_PATH = "/api/health"

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"])

type HeaderReader = { get(name: string): string | null }

/** First comma-separated hop, trimmed. Same shape as X-Forwarded-For parsing. */
export function firstForwardedValue(value: string | null): string | null {
  if (!value) return null
  const first = value.split(",")[0]?.trim()
  return first || null
}

/**
 * Parse a Host or X-Forwarded-Host value into a lowercase hostname.
 * Rejects values that are not a single host (URLs, paths, credentials).
 */
export function normalizeHostname(value: string | null | undefined): string | null {
  const raw = value?.trim()
  if (!raw) return null
  if (/[\s\\/@]/.test(raw) || raw.includes("://")) return null
  try {
    const hostname = new URL(`http://${raw}`).hostname.replace(/\.$/, "").toLowerCase()
    return hostname || null
  } catch {
    return null
  }
}

export function isLocalHostname(hostname: string | null): boolean {
  return hostname !== null && LOCAL_HOSTS.has(hostname)
}

export function isHealthCheckPath(pathname: string): boolean {
  return pathname === HEALTH_CHECK_PATH || pathname === `${HEALTH_CHECK_PATH}/`
}

/**
 * Public hostname for this request. Prefer a well-formed x-forwarded-host,
 * then host, then the URL hostname Next already parsed.
 */
export function requestHostname(headers: HeaderReader, fallback?: string | null): string | null {
  const forwarded = normalizeHostname(firstForwardedValue(headers.get("x-forwarded-host")))
  if (forwarded) return forwarded
  const host = normalizeHostname(headers.get("host"))
  if (host) return host
  return normalizeHostname(fallback ?? null)
}

export function canonicalRedirectUrl(pathname: string, search: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`
  return `${CANONICAL_ORIGIN}${path}${search}`
}

/**
 * Absolute 301 target when this request arrived on the Render hostname.
 * Returns null for health checks, local dev hosts, and the canonical site.
 */
export function renderHostRedirectUrl(request: {
  headers: HeaderReader
  nextUrl: { pathname: string; search: string; hostname: string }
}): string | null {
  const { pathname, search, hostname: urlHostname } = request.nextUrl
  if (isHealthCheckPath(pathname)) return null

  const hostHeader = normalizeHostname(request.headers.get("host"))
  const hostname = requestHostname(request.headers, urlHostname)

  // next start binds 0.0.0.0, so request.nextUrl.hostname is the bind address,
  // not the visitor Host. Decide from headers only. Local Host values stay local.
  if (isLocalHostname(hostHeader) || isLocalHostname(hostname)) return null

  // Canonical (and www) requests stay on this app even if a client spoofs
  // x-forwarded-host. www continues to use the existing next.config redirect.
  if (hostHeader === CANONICAL_HOST || hostHeader === WWW_HOST) return null

  if (hostname !== RENDER_HOST) return null
  return canonicalRedirectUrl(pathname, search)
}
