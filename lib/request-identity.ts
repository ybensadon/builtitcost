import { createHash, createHmac } from "crypto"
import { headers } from "next/headers"

/**
 * Raw IP addresses are never stored or logged. They are read once per request,
 * hashed with a server-side key, and the hash is what the database sees.
 */
function key(): string {
  const configured = process.env.IP_HASH_SECRET?.trim()
  if (configured) return configured
  // No new env var is required: derive a stable key from the database URL, which is already secret.
  return createHash("sha256").update(`bic-ip-hash:${process.env.DATABASE_URL ?? "local-dev"}`).digest("hex")
}

export function hashValue(value: string): string {
  return createHmac("sha256", key()).update(value).digest("hex").slice(0, 40)
}

/** First hop of X-Forwarded-For, else X-Real-IP. */
export function ipFromHeaders(list: { get(name: string): string | null }): string {
  const forwarded = list.get("x-forwarded-for")
  const first = forwarded?.split(",")[0]?.trim()
  if (first) return first
  return list.get("x-real-ip")?.trim() || "unknown"
}

export interface RequestIdentity {
  ip: string
  ipHash: string
  isAdminIp: boolean
}

export function identityFromHeaders(list: { get(name: string): string | null }): RequestIdentity {
  const ip = ipFromHeaders(list)
  return { ip, ipHash: hashValue(`ip:${ip}`), isAdminIp: ipInList(ip, process.env.ADMIN_IP_CIDRS) }
}

export async function requestIdentity(): Promise<RequestIdentity> {
  return identityFromHeaders(await headers())
}

export function sessionHashOf(token: string | undefined): string | null {
  return token ? hashValue(`session:${token}`) : null
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".")
  if (parts.length !== 4) return null
  let value = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const n = Number(part)
    if (n > 255) return null
    value = value * 256 + n
  }
  return value
}

/** Comma-separated exact addresses or IPv4 CIDRs. Anything else never matches. */
export function ipInList(ip: string, list: string | undefined): boolean {
  if (!list || !ip) return false
  const target = ipv4ToInt(ip)
  for (const raw of list.split(",")) {
    const entry = raw.trim()
    if (!entry) continue
    if (entry === ip) return true
    const [base, bits] = entry.split("/")
    if (bits === undefined || target === null) continue
    const baseInt = ipv4ToInt(base)
    const length = Number(bits)
    if (baseInt === null || !Number.isInteger(length) || length < 0 || length > 32) continue
    const mask = length === 0 ? 0 : (0xffffffff << (32 - length)) >>> 0
    if (((target & mask) >>> 0) === ((baseInt & mask) >>> 0)) return true
  }
  return false
}
