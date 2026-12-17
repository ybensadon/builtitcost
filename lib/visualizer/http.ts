/**
 * Shared response helpers for /api/visualizer/*: 404 when the flag is off, never cached, never indexed.
 */
import type { JobId } from "@/lib/estimator/ui"
import { VIZ_JOB_FOR, visualizerEnabled, visualizerOnFor } from "./config"
import { clearCookie, readCookie, sessionCookie } from "./session"

export const VIZ_HEADERS: Record<string, string> = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
}

export function secureCookies(request: Request): boolean {
  return process.env.NODE_ENV === "production" || new URL(request.url).protocol === "https:"
}

export function vizJson(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...VIZ_HEADERS, ...extra } })
}

/** The flag is off (or the job isn't allowed): a plain 404, as if the route did not exist. */
export function flagOff(job?: JobId | null): Response | null {
  if (!visualizerEnabled()) return new Response("Not found", { status: 404, headers: VIZ_HEADERS })
  if (job && !visualizerOnFor(job)) return new Response("Not found", { status: 404, headers: VIZ_HEADERS })
  return null
}

export function tokenFrom(request: Request): string | null {
  return readCookie(request.headers.get("cookie"))
}

export function withCookie(response: Response, cookie: string): Response {
  response.headers.append("Set-Cookie", cookie)
  return response
}

export function setSession(response: Response, request: Request, token: string, expiresAt: Date): Response {
  return withCookie(response, sessionCookie(token, expiresAt, new Date(), secureCookies(request)))
}

export function dropSession(response: Response, request: Request): Response {
  return withCookie(response, clearCookie(secureCookies(request)))
}

export function jobFrom(value: unknown): JobId | null {
  return value === "roofing" || value === "painting" || value === "flooring" ? value : null
}

export { VIZ_JOB_FOR }
