import fs from "node:fs"
import path from "node:path"
import { gunzipSync } from "node:zlib"
import maxmind, { Reader, type CountryResponse } from "maxmind"
import { NextResponse } from "next/server"
import { isVerifiedSearchCrawler, resetSearchCrawlerCache } from "@/lib/search-crawler"

/**
 * App-level country blocking for public pages and APIs.
 *
 * DNS stays on Squarespace, so Cloudflare country headers are usually absent.
 * The client IP is resolved from forwarding headers, then looked up in the
 * local DB-IP Country Lite MMDB. Lookups fail open when the address cannot
 * be parsed or the database file is missing.
 *
 * Genuine Googlebot and Bingbot are allowed through after IP verification
 * against the bundled official ranges, with forward-confirmed reverse DNS as
 * a fallback. User-Agent alone never exempts a request: that header is spoofable.
 * The crawler check runs only when the country would otherwise be blocked.
 */

const DEFAULT_MMDB = path.join(/* turbopackIgnore: true */ process.cwd(), "data", "geoip", "dbip-country-lite.mmdb")
const DEFAULT_MMDB_GZ = path.join(/* turbopackIgnore: true */ process.cwd(), "data", "geoip", "dbip-country-lite.mmdb.gz")

const BLOCKED_BODY = "Access restricted in your region."

type HeaderReader = { get(name: string): string | null }

let readerPromise: Promise<Reader<CountryResponse> | null> | null = null

export function geoBlockEnabled(): boolean {
  const raw = (process.env.GEO_BLOCK_ENABLED ?? "1").trim().toLowerCase()
  return raw !== "0" && raw !== "false" && raw !== "off" && raw !== "no"
}

export function blockedCountrySet(): Set<string> {
  const raw = process.env.BLOCKED_COUNTRIES ?? "CN,IN"
  const codes = raw
    .split(",")
    .map((part) => part.trim().toUpperCase())
    .filter((part) => /^[A-Z]{2}$/.test(part))
  return new Set(codes)
}

/** Prefer CDN client headers, then the first X-Forwarded-For hop, then X-Real-IP. */
export function clientIpFromHeaders(list: HeaderReader): string | null {
  const candidates = [
    list.get("cf-connecting-ip"),
    list.get("true-client-ip"),
    firstForwardedHop(list.get("x-forwarded-for")),
    list.get("x-real-ip"),
  ]
  for (const candidate of candidates) {
    const ip = normalizeIp(candidate)
    if (ip) return ip
  }
  return null
}

export function countryFromCfHeader(list: HeaderReader): string | null {
  const raw = list.get("cf-ipcountry")?.trim().toUpperCase() ?? ""
  if (!raw || raw === "XX" || raw === "T1") return null
  return /^[A-Z]{2}$/.test(raw) ? raw : null
}

export function isHealthPath(pathname: string): boolean {
  return pathname === "/api/health" || pathname === "/api/health/"
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = normalizeIp(ip)
  if (!normalized) return false
  if (normalized.includes(":")) return isPrivateOrReservedIpv6(normalized)
  return isPrivateOrReservedIpv4(normalized)
}

export async function lookupCountry(ip: string): Promise<string | null> {
  const reader = await getReader()
  if (!reader) return null
  try {
    const result = reader.get(ip)
    const code = result?.country?.iso_code?.trim().toUpperCase()
    return code && /^[A-Z]{2}$/.test(code) ? code : null
  } catch {
    return null
  }
}

export async function shouldBlockRequest(request: {
  headers: HeaderReader
  nextUrl: { pathname: string }
}): Promise<boolean> {
  if (!geoBlockEnabled()) return false
  if (isHealthPath(request.nextUrl.pathname)) return false

  const ip = clientIpFromHeaders(request.headers)
  if (ip && isPrivateOrReservedIp(ip)) return false

  const headerCountry = countryFromCfHeader(request.headers)
  if (headerCountry) {
    if (!blockedCountrySet().has(headerCountry)) return false
    return !(ip && (await isVerifiedSearchCrawler(ip)))
  }

  if (!ip) return false
  const country = await lookupCountry(ip)
  if (!country) return false
  if (!blockedCountrySet().has(country)) return false
  return !(await isVerifiedSearchCrawler(ip))
}

export function blockedRegionResponse(): NextResponse {
  return new NextResponse(BLOCKED_BODY, {
    status: 403,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  })
}

/** Test helper: drop the cached MMDB reader after env or file changes. */
export function resetGeoBlockCache(): void {
  readerPromise = null
  resetSearchCrawlerCache()
}

async function getReader(): Promise<Reader<CountryResponse> | null> {
  if (!readerPromise) {
    readerPromise = loadReader().catch(() => null)
  }
  return readerPromise
}

async function loadReader(): Promise<Reader<CountryResponse> | null> {
  const configured = process.env.GEOIP_DB_PATH?.trim()
  if (configured) return openDatabase(configured, `${configured}.gz`)
  return openDatabase(DEFAULT_MMDB, DEFAULT_MMDB_GZ)
}

async function openDatabase(mmdbPath: string, gzPath: string): Promise<Reader<CountryResponse> | null> {
  try {
    if (fs.existsSync(/* turbopackIgnore: true */ mmdbPath)) {
      return await maxmind.open<CountryResponse>(mmdbPath)
    }
    if (fs.existsSync(/* turbopackIgnore: true */ gzPath)) {
      const unpacked = gunzipSync(fs.readFileSync(/* turbopackIgnore: true */ gzPath))
      return new Reader<CountryResponse>(unpacked)
    }
  } catch {
    return null
  }
  return null
}

function firstForwardedHop(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim()
  return first || null
}

function normalizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null
  let ip = raw.trim()
  if (!ip || ip.toLowerCase() === "unknown") return null
  if (ip.startsWith("[") && ip.includes("]")) {
    ip = ip.slice(1, ip.indexOf("]"))
  }
  if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(ip)) {
    ip = ip.slice(0, ip.lastIndexOf(":"))
  }
  if (ip.toLowerCase().startsWith("::ffff:")) {
    const mapped = ip.slice(7)
    if (maxmind.validate(mapped)) return mapped
  }
  return maxmind.validate(ip) ? ip : null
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

function ipv4InCidr(ip: string, base: string, bits: number): boolean {
  const target = ipv4ToInt(ip)
  const network = ipv4ToInt(base)
  if (target === null || network === null) return false
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0
  return (target & mask) === (network & mask)
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  return (
    ipv4InCidr(ip, "0.0.0.0", 8) ||
    ipv4InCidr(ip, "10.0.0.0", 8) ||
    ipv4InCidr(ip, "127.0.0.0", 8) ||
    ipv4InCidr(ip, "169.254.0.0", 16) ||
    ipv4InCidr(ip, "172.16.0.0", 12) ||
    ipv4InCidr(ip, "192.168.0.0", 16) ||
    ipv4InCidr(ip, "224.0.0.0", 4) ||
    ipv4InCidr(ip, "240.0.0.0", 4)
  )
}

function isPrivateOrReservedIpv6(ip: string): boolean {
  const lower = ip.toLowerCase()
  if (lower === "::1" || lower === "::") return true
  const first = lower.split(":")[0] ?? ""
  if (first.startsWith("fc") || first.startsWith("fd")) return true
  if (first.startsWith("fe8") || first.startsWith("fe9") || first.startsWith("fea") || first.startsWith("feb")) {
    return true
  }
  if (first.startsWith("ff")) return true
  return false
}
