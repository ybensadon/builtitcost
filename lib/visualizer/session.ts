/**
 * Anonymous 24-hour visualizer session (DESIGN 11.9). The token is random, lives only in the HttpOnly bic_viz
 * cookie and is stored server-side only as a SHA-256 hash. expiresAt = first upload + 24 h and never moves.
 */
import { createHash, randomBytes } from "crypto"
import { SESSION_PREVIEW_CAP, VIZ_COOKIE, VIZ_TTL_MS } from "./config"

export function newToken(): string {
  return randomBytes(32).toString("base64url")
}

export function tokenHash(token: string): string {
  return createHash("sha256").update("bic-viz:" + token).digest("hex")
}

export function isTokenShape(token: string | undefined | null): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token)
}

/** Fixed at the first upload; later uploads and renders never extend it. */
export function expiryFor(firstUpload: Date): Date {
  return new Date(firstUpload.getTime() + VIZ_TTL_MS)
}

export function isExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return now.getTime() >= expiresAt.getTime()
}

/** Set-Cookie value. Max-Age runs out exactly at the session expiry. */
export function sessionCookie(token: string, expiresAt: Date, now: Date = new Date(), secure = true): string {
  const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000))
  return [VIZ_COOKIE + "=" + token, "Path=/", "Max-Age=" + maxAge, "HttpOnly", ...(secure ? ["Secure"] : []), "SameSite=Lax"].join("; ")
}

export function clearCookie(secure = true): string {
  return [VIZ_COOKIE + "=", "Path=/", "Max-Age=0", "HttpOnly", ...(secure ? ["Secure"] : []), "SameSite=Lax"].join("; ")
}

export function readCookie(header: string | null | undefined): string | null {
  for (const part of (header ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=")
    if (name === VIZ_COOKIE) return rest.join("=") || null
  }
  return null
}

/** Previews left. Reserved (pending) and finished renders count; failed and cancelled ones are refunded. */
export function previewsLeft(used: number, cap = SESSION_PREVIEW_CAP): number {
  return Math.max(0, cap - used)
}

/** Whether n more renders fit. The session cap is all or nothing per request. */
export function canReserve(used: number, n: number, cap = SESSION_PREVIEW_CAP): boolean {
  return n > 0 && used + n <= cap
}

/**
 * Daily spend check. Fails closed: with no cap or no per-render cost set, hosted renders are refused.
 * A cost of 0 (the local mock) always passes.
 */
export function spendAllows(spentUsd: number, costPerRenderUsd: number | null, dailyCapUsd: number | null, n = 1): boolean {
  if (costPerRenderUsd === 0) return true
  if (costPerRenderUsd == null || dailyCapUsd == null) return false
  return spentUsd + costPerRenderUsd * n <= dailyCapUsd + 1e-9
}

/** UTC day key for the daily usage counter. */
export function dayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}
