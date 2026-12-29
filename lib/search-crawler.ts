import { BlockList, isIP } from "node:net"
import { resolve4, resolve6, reverse } from "node:dns/promises"
import googlebotRanges from "@/data/crawlers/googlebot.json"
import bingbotRanges from "@/data/crawlers/bingbot.json"

/**
 * Verify Googlebot and Bingbot by IP, using the official ranges committed in
 * data/crawlers. User-Agent is ignored: that header is spoofable.
 *
 * Forward-confirmed reverse DNS is a fallback for addresses outside the lists.
 * Only googlebot.com, google.com, and search.msn.com hostnames are accepted.
 * googleusercontent.com is rejected because ordinary Google Cloud customers
 * can publish PTR records there.
 */

const RDNS_TIMEOUT_MS = 250
const RDNS_CACHE_MAX = 256
const RDNS_CACHE_TTL_MS = 10 * 60 * 1000

const ALLOWED_HOST_SUFFIXES = ["googlebot.com", "google.com", "search.msn.com"] as const

type PrefixFile = {
  prefixes?: Array<{ ipv4Prefix?: string; ipv6Prefix?: string }>
}

type DnsFns = {
  reverse: (ip: string) => Promise<string[]>
  resolve4: (hostname: string) => Promise<string[]>
  resolve6: (hostname: string) => Promise<string[]>
}

type CacheEntry = { allowed: boolean; expiresAt: number }

const listedRanges = buildBlockList([googlebotRanges as PrefixFile, bingbotRanges as PrefixFile])
const rdnsCache = new Map<string, CacheEntry>()
const rdnsInflight = new Map<string, Promise<boolean>>()

let dnsFns: DnsFns = { reverse, resolve4, resolve6 }

export function isListedSearchCrawlerIp(ip: string): boolean {
  const family = ipFamily(ip)
  if (!family) return false
  try {
    return listedRanges.check(ip, family)
  } catch {
    return false
  }
}

export async function isVerifiedSearchCrawler(ip: string): Promise<boolean> {
  if (isListedSearchCrawlerIp(ip)) return true
  return verifySearchCrawlerRdns(ip)
}

export function isAllowedCrawlerHostname(hostname: string): boolean {
  const host = hostname.trim().replace(/\.$/, "").toLowerCase()
  if (!host) return false
  if (host === "googleusercontent.com" || host.endsWith(".googleusercontent.com")) return false
  return ALLOWED_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
}

/** Test helper: replace DNS lookups. Pass null to restore the real resolver. */
export function setSearchCrawlerDnsForTests(next: DnsFns | null): void {
  dnsFns = next ?? { reverse, resolve4, resolve6 }
  resetSearchCrawlerCache()
}

export function resetSearchCrawlerCache(): void {
  rdnsCache.clear()
  rdnsInflight.clear()
}

async function verifySearchCrawlerRdns(ip: string): Promise<boolean> {
  const cached = readCache(ip)
  if (cached !== null) return cached

  const pending = rdnsInflight.get(ip)
  if (pending) return pending

  const lookup = lookupRdns(ip)
    .then((allowed) => {
      writeCache(ip, allowed)
      return allowed
    })
    .finally(() => {
      rdnsInflight.delete(ip)
    })
  rdnsInflight.set(ip, lookup)
  return lookup
}

async function lookupRdns(ip: string): Promise<boolean> {
  try {
    const hostnames = await withTimeout(dnsFns.reverse(ip), RDNS_TIMEOUT_MS)
    const candidates = hostnames.filter((hostname) => isAllowedCrawlerHostname(hostname))
    if (candidates.length === 0) return false

    for (const hostname of candidates) {
      if (await forwardConfirms(hostname, ip)) return true
    }
    return false
  } catch {
    return false
  }
}

async function forwardConfirms(hostname: string, ip: string): Promise<boolean> {
  const family = ipFamily(ip)
  if (!family) return false
  try {
    const addresses =
      family === "ipv4"
        ? await withTimeout(dnsFns.resolve4(hostname), RDNS_TIMEOUT_MS)
        : await withTimeout(dnsFns.resolve6(hostname), RDNS_TIMEOUT_MS)
    return addresses.some((address) => sameIp(address, ip))
  } catch {
    return false
  }
}

function buildBlockList(files: PrefixFile[]): BlockList {
  const list = new BlockList()
  for (const file of files) {
    for (const prefix of file.prefixes ?? []) {
      const cidr = prefix.ipv4Prefix ?? prefix.ipv6Prefix
      if (!cidr) continue
      const slash = cidr.lastIndexOf("/")
      if (slash <= 0) continue
      const address = cidr.slice(0, slash)
      const bits = Number(cidr.slice(slash + 1))
      const family = ipFamily(address)
      if (!family || !Number.isInteger(bits)) continue
      list.addSubnet(address, bits, family)
    }
  }
  return list
}

function ipFamily(ip: string): "ipv4" | "ipv6" | null {
  const version = isIP(ip)
  if (version === 4) return "ipv4"
  if (version === 6) return "ipv6"
  return null
}

function sameIp(left: string, right: string): boolean {
  if (left === right) return true
  const a = canonicalizeIp(left)
  const b = canonicalizeIp(right)
  return Boolean(a && b && a === b)
}

function canonicalizeIp(ip: string): string | null {
  const version = isIP(ip)
  if (version === 4) return ip
  if (version !== 6) return null
  try {
    return new URL(`http://[${ip}]`).hostname.replace(/^\[|\]$/g, "").toLowerCase()
  } catch {
    return ip.toLowerCase()
  }
}

function readCache(ip: string): boolean | null {
  const entry = rdnsCache.get(ip)
  if (!entry) return null
  if (entry.expiresAt <= Date.now()) {
    rdnsCache.delete(ip)
    return null
  }
  rdnsCache.delete(ip)
  rdnsCache.set(ip, entry)
  return entry.allowed
}

function writeCache(ip: string, allowed: boolean): void {
  if (rdnsCache.has(ip)) rdnsCache.delete(ip)
  rdnsCache.set(ip, { allowed, expiresAt: Date.now() + RDNS_CACHE_TTL_MS })
  while (rdnsCache.size > RDNS_CACHE_MAX) {
    const oldest = rdnsCache.keys().next().value
    if (oldest === undefined) break
    rdnsCache.delete(oldest)
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("dns timeout")), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}
