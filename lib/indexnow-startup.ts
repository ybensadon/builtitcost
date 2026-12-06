import sitemap from "@/app/sitemap"
import { prisma } from "@/lib/db"
import {
  canonicalizeUrlList,
  diffIndexNowUrls,
  indexNowKey,
  indexNowKeyLocation,
  submitIndexNow,
  type IndexNowResult,
  type SitemapStamp,
} from "@/lib/indexnow"

/**
 * Session advisory-lock id (signed int8).
 * `pg_try_advisory_lock` / `pg_advisory_unlock` overload `(bigint)` and `(int, int)` only.
 * Prisma binds JavaScript integers as bigint, so two arguments become
 * `pg_try_advisory_lock(bigint, bigint)`, which Postgres does not have.
 * One bigint parameter, cast in SQL, matches the single-key overload.
 * The lock is released on unlock or when the session ends.
 */
export const INDEXNOW_LOCK_KEY = BigInt("872198331204")

export const INDEXNOW_SNAPSHOT_ID = "current"

export type IndexNowRuntime = {
  loadSitemap: () => Promise<SitemapStamp[]>
  loadSnapshot: () => Promise<Record<string, string> | null>
  saveSnapshot: (snapshot: Record<string, string>) => Promise<void>
  tryLock: () => Promise<boolean>
  unlock: () => Promise<void>
  submit: (urls: string[]) => Promise<IndexNowResult>
  waitUntilKeyLive: () => Promise<boolean>
  log?: (message: string) => void
}

export type SyncIndexNowResult = {
  pinged: string[]
  firstRun: boolean
  skipped?: string
  submitOk?: boolean
}

/**
 * Auto-ping only on a Render production server start, not during `next build`,
 * local `next start`, or tests. Set INDEXNOW_AUTO=1 to opt in off-Render.
 * Set INDEXNOW_DISABLE=1 to opt out even on Render.
 */
export function shouldAutoPing(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.INDEXNOW_DISABLE === "1") return false
  if (env.NODE_ENV !== "production") return false
  if (env.NEXT_RUNTIME === "edge") return false
  const phase = env.NEXT_PHASE
  if (phase === "phase-production-build" || phase === "phase-development-server") return false
  if (env.RENDER === "true" || env.INDEXNOW_AUTO === "1") return true
  return false
}

function lockFailureDetail(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err)
  if (!err || typeof err !== "object" || !("code" in err)) return message
  const code = err.code
  if (typeof code !== "string" || code.length === 0 || message.includes(code)) return message
  return `${message} (${code})`
}

function stampsFromSitemap(entries: Array<{ url: string; lastModified?: string | Date }>): SitemapStamp[] {
  const stamps: SitemapStamp[] = []
  for (const entry of entries) {
    const lastModified =
      entry.lastModified instanceof Date
        ? entry.lastModified.toISOString()
        : entry.lastModified
          ? String(entry.lastModified)
          : ""
    stamps.push({ url: entry.url, lastModified })
  }
  return stamps
}

export async function syncIndexNow(runtime: IndexNowRuntime): Promise<SyncIndexNowResult> {
  const log = runtime.log ?? ((message: string) => console.info(`[indexnow] ${message}`))
  let locked: boolean
  try {
    locked = await runtime.tryLock()
  } catch (err) {
    console.error(
      `[indexnow] advisory lock query failed; skipping this boot with no ping and no snapshot write: ${lockFailureDetail(err)}`,
    )
    return { pinged: [], firstRun: false, skipped: "lock-error" }
  }
  if (!locked) {
    log("another instance holds the advisory lock; skipping")
    return { pinged: [], firstRun: false, skipped: "lock" }
  }
  try {
    const previous = await runtime.loadSnapshot()
    const firstRun = previous == null
    if (firstRun) {
      const live = await runtime.waitUntilKeyLive()
      if (!live) {
        log("first run: public key file is not live yet; leaving snapshot empty so a later start can retry the seed list")
        return { pinged: [], firstRun: true, skipped: "key-not-live" }
      }
    }
    const current = stampsFromSitemap(await runtime.loadSitemap())
    const diff = diffIndexNowUrls(current, previous)
    if (diff.toPing.length === 0) {
      log(firstRun ? "first run: seed list was empty" : "no sitemap changes since the last snapshot")
      if (firstRun || snapshotsDiffer(previous, diff.snapshot)) {
        await runtime.saveSnapshot(diff.snapshot)
      }
      return { pinged: [], firstRun, submitOk: true }
    }
    log(firstRun ? `first run: pinging ${diff.toPing.length} seed URL(s)` : `pinging ${diff.toPing.length} changed URL(s)`)
    const result = await runtime.submit(diff.toPing)
    if (!result.ok) {
      log("submit failed; snapshot was not updated, so the next start can retry")
      return { pinged: diff.toPing, firstRun, submitOk: false }
    }
    await runtime.saveSnapshot(diff.snapshot)
    return { pinged: canonicalizeUrlList(diff.toPing), firstRun, submitOk: true }
  } finally {
    await runtime.unlock()
  }
}

function snapshotsDiffer(previous: Record<string, string> | null, next: Record<string, string>): boolean {
  if (!previous) return true
  const prevKeys = Object.keys(previous)
  const nextKeys = Object.keys(next)
  if (prevKeys.length !== nextKeys.length) return true
  for (const key of nextKeys) {
    if (previous[key] !== next[key]) return true
  }
  return false
}

export async function waitUntilIndexNowKeyLive(options: {
  fetch?: typeof fetch
  keyLocation?: string
  key?: string
  attempts?: number
  delayMs?: number
  sleep?: (ms: number) => Promise<void>
  timeoutMs?: number
} = {}): Promise<boolean> {
  if (process.env.INDEXNOW_SKIP_KEY_WAIT === "1") return true
  const fetchFn = options.fetch ?? globalThis.fetch
  const key = options.key ?? indexNowKey()
  const location = options.keyLocation ?? indexNowKeyLocation(key)
  const attempts = options.attempts ?? 30
  const delayMs = options.delayMs ?? 10_000
  const timeoutMs = options.timeoutMs ?? 5_000
  const sleep = options.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)))
  if (typeof fetchFn !== "function") return false
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      try {
        const response = await fetchFn(location, {
          method: "GET",
          headers: { accept: "text/plain" },
          signal: controller.signal,
          cache: "no-store",
        })
        if (response.ok) {
          const body = (await response.text()).trim()
          if (body === key) return true
        }
      } finally {
        clearTimeout(timer)
      }
    } catch {
      // The new deploy may not be on the public host yet.
    }
    if (i < attempts - 1) await sleep(delayMs)
  }
  console.error(`[indexnow] public key file was not reachable at ${location} after ${attempts} attempt(s)`)
  return false
}

async function loadSnapshot(): Promise<Record<string, string> | null> {
  const row = await prisma.indexNowSnapshot.findUnique({ where: { id: INDEXNOW_SNAPSHOT_ID } })
  if (!row) return null
  try {
    const parsed = JSON.parse(row.urlsJson) as unknown
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null
    return parsed as Record<string, string>
  } catch {
    console.error("[indexnow] stored snapshot was not valid JSON; treating this as a first run")
    return null
  }
}

async function saveSnapshot(snapshot: Record<string, string>): Promise<void> {
  const urlsJson = JSON.stringify(snapshot)
  await prisma.indexNowSnapshot.upsert({
    where: { id: INDEXNOW_SNAPSHOT_ID },
    create: { id: INDEXNOW_SNAPSHOT_ID, urlsJson },
    update: { urlsJson },
  })
}

async function tryLock(): Promise<boolean> {
  const rows = await prisma.$queryRaw<Array<{ acquired: boolean }>>`
    SELECT pg_try_advisory_lock(${INDEXNOW_LOCK_KEY}::bigint) AS acquired
  `
  const acquired = rows[0]?.acquired
  return acquired === true
}

async function unlock(): Promise<void> {
  try {
    await prisma.$queryRaw`
      SELECT pg_advisory_unlock(${INDEXNOW_LOCK_KEY}::bigint)
    `
  } catch (err) {
    console.error("[indexnow] could not release advisory lock", err)
  }
}

async function loadSitemap(): Promise<SitemapStamp[]> {
  const entries = await sitemap()
  return stampsFromSitemap(entries)
}

export function productionIndexNowRuntime(): IndexNowRuntime {
  return {
    loadSitemap,
    loadSnapshot,
    saveSnapshot,
    tryLock,
    unlock,
    submit: (urls) => submitIndexNow(urls),
    waitUntilKeyLive: () => waitUntilIndexNowKeyLive(),
  }
}

/** Called from instrumentation on production server start. Never throws into the request path. */
export async function runIndexNowOnStartup(): Promise<SyncIndexNowResult | void> {
  if (!shouldAutoPing()) return
  try {
    return await syncIndexNow(productionIndexNowRuntime())
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[indexnow] startup sync failed: ${message}`)
  }
}
