import { createHash, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

export const ADMIN_COOKIE = "bic_admin"

/** Admin is off unless ADMIN_SECRET is set. There is no account system. */
export function adminEnabled(): boolean {
  return Boolean(process.env.ADMIN_SECRET?.trim())
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest()
}

export function secretMatches(candidate: string): boolean {
  const secret = process.env.ADMIN_SECRET?.trim()
  if (!secret || !candidate) return false
  return timingSafeEqual(digest(candidate), digest(secret))
}

/** The cookie holds a digest of the secret, never the secret. Changing ADMIN_SECRET signs everyone out. */
export function adminCookieValue(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim()
  if (!secret) return null
  return createHash("sha256").update(`bic-admin-session:${secret}`).digest("hex")
}

export async function isAdmin(): Promise<boolean> {
  const expected = adminCookieValue()
  if (!expected) return false
  const jar = await cookies()
  const value = jar.get(ADMIN_COOKIE)?.value
  if (!value || value.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected))
}
