import { revalidateTag } from "next/cache"
import { clearGoneCache } from "@/lib/gone"
import { secretMatches, adminEnabled } from "@/lib/admin-auth"
import { lockoutSeconds, takeRate } from "@/lib/rate-limit"
import { identityFromHeaders } from "@/lib/request-identity"

/** Every admin API answer carries these, so nothing here is indexed or cached. */
export const ADMIN_API_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
} as const

export function adminJson(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...ADMIN_API_HEADERS, ...extra } })
}

export function bearerToken(request: Request): string {
  const header = request.headers.get("authorization") ?? ""
  const match = /^Bearer[ \t]+(.+)$/i.exec(header.trim())
  return match ? match[1].trim() : ""
}

/** True when the request carries `Authorization: Bearer <ADMIN_SECRET>`. Constant-time; false when ADMIN_SECRET is unset. */
export function hasAdminBearer(request: Request): boolean {
  if (!adminEnabled()) return false
  const token = bearerToken(request)
  return token.length > 0 && secretMatches(token)
}

/**
 * Gate for /api/admin/*. Returns a Response to send back, or null when the caller may proceed.
 * - ADMIN_SECRET unset: 404, as if the API did not exist.
 * - Too many wrong tokens from this address: 429 before the token is even compared.
 * - Wrong or missing token: 401, and the failure is counted.
 * - Every request is counted against a generous per-address limit.
 */
export async function guardAdminApi(request: Request): Promise<Response | null> {
  if (!adminEnabled()) return adminJson({ error: "Not found" }, 404)
  const { ipHash } = identityFromHeaders(request.headers)

  const locked = await lockoutSeconds("adminApiFail", ipHash)
  if (locked > 0) return adminJson({ error: "Too many failed attempts. Try again later." }, 429, { "Retry-After": String(locked) })

  const rate = await takeRate("adminApi", [ipHash])
  if (!rate.ok) return adminJson({ error: "Rate limit reached. Slow down." }, 429, { "Retry-After": String(rate.retryAfterSec) })

  if (!hasAdminBearer(request)) {
    await takeRate("adminApiFail", [ipHash])
    return adminJson({ error: "Unauthorized" }, 401, { "WWW-Authenticate": 'Bearer realm="builditcost-admin"' })
  }
  return null
}

/** Drops cached public pages after a decision. Route Handlers cannot call updateTag, so this expires the tags at once. */
export function expireReviewCaches(slug?: string): void {
  revalidateTag("estimates", { expire: 0 })
  if (slug) revalidateTag(`estimate:${slug}`, { expire: 0 })
  clearGoneCache()
}

/** Reads a small JSON body, or null when it is missing, too large, or not an object. */
export async function readJsonObject(request: Request, maxBytes = 4096): Promise<Record<string, unknown> | null> {
  try {
    const text = await request.text()
    if (text.length > maxBytes) return null
    const value: unknown = JSON.parse(text)
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null
  } catch {
    return null
  }
}
