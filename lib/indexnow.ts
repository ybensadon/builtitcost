/** IndexNow helper. The key is public by design: it is also the filename at /<key>.txt. */

export const INDEXNOW_HOST = "builditcost.com"
export const INDEXNOW_BASE_URL = "https://builditcost.com"
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow"
export const INDEXNOW_TIMEOUT_MS = 8_000
export const INDEXNOW_MAX_URLS = 10_000

/** Baked-in key; matches public/<key>.txt. INDEXNOW_KEY may override when rotating both together. */
export const INDEXNOW_FILE_KEY = "9c1f5398ca8a7ba13fa28ffb3ba96591"

/** First-deploy seed list. Used only when no snapshot exists, so a first boot never mass-pings the sitemap. */
export const INDEXNOW_SEED_PATHS = [
  "/guides/interior-painting-cost-by-room",
  "/guides/hvac-replacement-cost-by-system",
  "/guides/bathroom-remodel-cost-breakdown",
  "/guides/kitchen-remodel-cost-breakdown",
] as const

export function indexNowKey(): string {
  const fromEnv = process.env.INDEXNOW_KEY?.trim()
  if (fromEnv) return fromEnv
  return INDEXNOW_FILE_KEY
}

export function indexNowKeyLocation(key = indexNowKey()): string {
  return `${INDEXNOW_BASE_URL}/${key}.txt`
}

export function indexNowSeedUrls(): string[] {
  return INDEXNOW_SEED_PATHS.map((path) => `${INDEXNOW_BASE_URL}${path}`)
}

/**
 * Accept a path or absolute URL and return the canonical https://builditcost.com URL.
 * Localhost and www are rewritten to the apex. Other hosts are rejected.
 */
export function canonicalIndexNowUrl(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  try {
    const hasHost = /^https?:\/\//i.test(raw)
    const url = hasHost ? new URL(raw) : new URL(raw.startsWith("/") ? raw : `/${raw}`, INDEXNOW_BASE_URL)
    const host = url.hostname.replace(/^www\./i, "").toLowerCase()
    const isLocal = host === "localhost" || host === "127.0.0.1"
    if (host !== INDEXNOW_HOST && !isLocal) return null
    let path = url.pathname || "/"
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1)
    return path === "/" ? `${INDEXNOW_BASE_URL}/` : `${INDEXNOW_BASE_URL}${path}`
  } catch {
    return null
  }
}

export function canonicalizeUrlList(inputs: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const input of inputs) {
    const url = canonicalIndexNowUrl(input)
    if (!url || seen.has(url)) continue
    seen.add(url)
    out.push(url)
  }
  return out
}

export type SitemapStamp = { url: string; lastModified: string }

export function snapshotFromEntries(entries: SitemapStamp[]): Record<string, string> {
  const snapshot: Record<string, string> = {}
  for (const entry of entries) {
    const url = canonicalIndexNowUrl(entry.url)
    if (!url) continue
    snapshot[url] = normalizeLastmod(entry.lastModified)
  }
  return snapshot
}

export function normalizeLastmod(value: string | Date): string {
  if (value instanceof Date) return value.toISOString()
  return String(value).trim()
}

export type IndexNowDiff = {
  toPing: string[]
  snapshot: Record<string, string>
  firstRun: boolean
}

/**
 * Compare the current sitemap (URL + lastmod) to the stored snapshot.
 * A missing snapshot is a first run: ping only the seed list, and still store the full snapshot.
 * Later runs ping URLs that are new, whose lastmod changed, or that disappeared (deletes).
 */
export function diffIndexNowUrls(
  current: SitemapStamp[],
  previous: Record<string, string> | null,
  seedUrls: string[] = indexNowSeedUrls(),
): IndexNowDiff {
  const snapshot = snapshotFromEntries(current)
  if (previous == null) {
    return {
      toPing: canonicalizeUrlList(seedUrls),
      snapshot,
      firstRun: true,
    }
  }
  const toPing: string[] = []
  const seen = new Set<string>()
  const add = (url: string) => {
    if (seen.has(url)) return
    seen.add(url)
    toPing.push(url)
  }
  for (const [url, lastmod] of Object.entries(snapshot)) {
    if (!(url in previous) || previous[url] !== lastmod) add(url)
  }
  for (const url of Object.keys(previous)) {
    if (!(url in snapshot)) add(url)
  }
  return { toPing, snapshot, firstRun: false }
}

export type IndexNowResult = {
  ok: boolean
  status?: number
  submitted: number
  error?: string
  urlList: string[]
}

export type SubmitIndexNowOptions = {
  fetch?: typeof fetch
  timeoutMs?: number
  endpoint?: string
  key?: string
  host?: string
  keyLocation?: string
}

/**
 * POST a batch of absolute builditcost.com URLs to IndexNow.
 * Never throws: failures are logged and returned. Network can be injected for tests.
 */
export async function submitIndexNow(urls: string[], options: SubmitIndexNowOptions = {}): Promise<IndexNowResult> {
  const urlList = canonicalizeUrlList(urls).slice(0, INDEXNOW_MAX_URLS)
  if (urlList.length === 0) {
    return { ok: true, submitted: 0, urlList }
  }
  const key = options.key ?? indexNowKey()
  const host = options.host ?? INDEXNOW_HOST
  const keyLocation = options.keyLocation ?? indexNowKeyLocation(key)
  const endpoint = options.endpoint ?? INDEXNOW_ENDPOINT
  const timeoutMs = options.timeoutMs ?? INDEXNOW_TIMEOUT_MS
  const fetchFn = options.fetch ?? globalThis.fetch
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    if (typeof fetchFn !== "function") {
      const error = "fetch is not available"
      console.error("[indexnow]", error)
      return { ok: false, submitted: 0, error, urlList }
    }
    const response = await fetchFn(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
      signal: controller.signal,
    })
    const status = response.status
    const ok = status === 200 || status === 202
    if (ok) {
      console.info(`[indexnow] submitted ${urlList.length} URL(s), HTTP ${status}`)
    } else {
      let detail = ""
      try {
        detail = (await response.text()).slice(0, 200)
      } catch {
        detail = ""
      }
      const error = `HTTP ${status}${detail ? `: ${detail}` : ""}`
      console.error(`[indexnow] submit failed: ${error}`)
      return { ok: false, status, submitted: 0, error, urlList }
    }
    return { ok: true, status, submitted: urlList.length, urlList }
  } catch (err) {
    const name = err instanceof Error ? err.name : ""
    const message = err instanceof Error ? err.message : String(err)
    const error = name === "AbortError" ? `timeout after ${timeoutMs}ms` : message
    console.error(`[indexnow] submit failed: ${error}`)
    return { ok: false, submitted: 0, error, urlList }
  } finally {
    clearTimeout(timer)
  }
}
