import { afterEach, describe, expect, it, vi } from "vitest"
import { indexNowSeedUrls } from "@/lib/indexnow"
import {
  INDEXNOW_LOCK_KEY,
  productionIndexNowRuntime,
  syncIndexNow,
  type IndexNowRuntime,
} from "@/lib/indexnow-startup"

const queryRaw = vi.hoisted(() => vi.fn())

vi.mock("@/lib/db", () => ({
  prisma: {
    $queryRaw: queryRaw,
    indexNowSnapshot: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
  },
}))

function renderedSql(call: readonly unknown[]): { sql: string; values: unknown[] } {
  const strings = call[0] as TemplateStringsArray
  const values = call.slice(1)
  let sql = ""
  strings.forEach((part, index) => {
    sql += part
    if (index < values.length) sql += `$${index + 1}`
  })
  return { sql: sql.replace(/\s+/g, " ").trim(), values }
}

function memoryRuntime(options: {
  sitemap: { url: string; lastModified: string }[]
  snapshot?: Record<string, string> | null
}) {
  const state = {
    snapshot: options.snapshot === undefined ? null : options.snapshot,
    submitted: [] as string[][],
    saved: [] as Record<string, string>[],
    unlocked: 0,
  }
  const runtime: IndexNowRuntime = {
    loadSitemap: async () => options.sitemap,
    loadSnapshot: async () => state.snapshot,
    saveSnapshot: async (snapshot) => {
      state.snapshot = snapshot
      state.saved.push(snapshot)
    },
    tryLock: async () => {
      throw new Error("tests must inject the production lock")
    },
    unlock: async () => {
      state.unlocked += 1
    },
    submit: async (urls) => {
      state.submitted.push(urls)
      return { ok: true, status: 200, submitted: urls.length, urlList: urls }
    },
    waitUntilKeyLive: async () => true,
  }
  return { runtime, state }
}

const sitemap = [
  { url: "https://builditcost.com/guides/interior-painting-cost-by-room", lastModified: "2026-12-06" },
  { url: "https://builditcost.com/kitchen-remodel-cost", lastModified: "2026-12-01" },
]

describe("IndexNow advisory lock", () => {
  afterEach(() => {
    queryRaw.mockReset()
    vi.restoreAllMocks()
  })

  it("uses one bigint key for lock and unlock, and tells a query error apart from a held lock", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network is not allowed"))
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {})
    const production = productionIndexNowRuntime()

    queryRaw.mockResolvedValueOnce([{ acquired: true }])
    await expect(production.tryLock()).resolves.toBe(true)
    const lockCall = renderedSql(queryRaw.mock.calls[0])
    expect(lockCall.sql).toBe("SELECT pg_try_advisory_lock($1::bigint) AS acquired")
    expect(lockCall.values).toEqual([INDEXNOW_LOCK_KEY])
    expect(typeof lockCall.values[0]).toBe("bigint")

    queryRaw.mockResolvedValueOnce([{ pg_advisory_unlock: true }])
    await production.unlock()
    const unlockCall = renderedSql(queryRaw.mock.calls[1])
    expect(unlockCall.sql).toBe("SELECT pg_advisory_unlock($1::bigint)")
    expect(unlockCall.values).toEqual([INDEXNOW_LOCK_KEY])

    queryRaw.mockReset()
    queryRaw.mockResolvedValue([{ acquired: false }])
    const heldLogs: string[] = []
    const held = memoryRuntime({ sitemap, snapshot: null })
    const heldResult = await syncIndexNow({
      ...held.runtime,
      tryLock: () => production.tryLock(),
      unlock: () => production.unlock(),
      log: (message) => heldLogs.push(message),
    })
    expect(heldResult).toMatchObject({ skipped: "lock", pinged: [], firstRun: false })
    expect(heldLogs).toEqual(["another instance holds the advisory lock; skipping"])
    expect(consoleError).not.toHaveBeenCalled()
    expect(held.state.submitted).toHaveLength(0)
    expect(held.state.saved).toHaveLength(0)
    expect(held.state.unlocked).toBe(0)
    expect(queryRaw).toHaveBeenCalledTimes(1)
    expect(renderedSql(queryRaw.mock.calls[0]).sql).toBe("SELECT pg_try_advisory_lock($1::bigint) AS acquired")

    queryRaw.mockReset()
    const failure = Object.assign(new Error("function pg_try_advisory_lock(bigint, bigint) does not exist"), {
      code: "P2010",
    })
    queryRaw.mockRejectedValue(failure)
    const errorLogs: string[] = []
    const errored = memoryRuntime({ sitemap, snapshot: null })
    const errorResult = await syncIndexNow({
      ...errored.runtime,
      tryLock: () => production.tryLock(),
      unlock: () => production.unlock(),
      log: (message) => errorLogs.push(message),
    })
    expect(errorResult).toMatchObject({ skipped: "lock-error", pinged: [], firstRun: false })
    expect(errorLogs).toEqual([])
    expect(errored.state.submitted).toHaveLength(0)
    expect(errored.state.saved).toHaveLength(0)
    expect(errored.state.unlocked).toBe(0)
    expect(queryRaw).toHaveBeenCalledTimes(1)
    const errorText = consoleError.mock.calls.map((args) => args.map(String).join(" ")).join("\n")
    expect(errorText).toMatch(/advisory lock query failed/)
    expect(errorText).toMatch(/no ping and no snapshot write/)
    expect(errorText).toMatch(/function pg_try_advisory_lock\(bigint, bigint\) does not exist/)
    expect(errorText).toMatch(/P2010/)
    expect(errorText).not.toMatch(/another instance holds/)

    queryRaw.mockReset()
    consoleError.mockClear()
    queryRaw.mockImplementation(async (strings: TemplateStringsArray) => {
      const text = Array.from(strings).join(" ")
      if (text.includes("pg_advisory_unlock")) return [{ pg_advisory_unlock: true }]
      return [{ acquired: true }]
    })
    const seed = indexNowSeedUrls()
    const first = memoryRuntime({ sitemap, snapshot: null })
    const seeded = await syncIndexNow({
      ...first.runtime,
      tryLock: () => production.tryLock(),
      unlock: () => production.unlock(),
    })
    expect(seed).toHaveLength(4)
    expect(seeded).toMatchObject({ firstRun: true, submitOk: true, pinged: seed })
    expect(first.state.submitted).toEqual([seed])
    expect(seeded.pinged).not.toContain("https://builditcost.com/kitchen-remodel-cost")
    expect(first.state.saved).toHaveLength(1)
    expect(first.state.snapshot?.["https://builditcost.com/kitchen-remodel-cost"]).toBe("2026-12-01")
    expect(queryRaw).toHaveBeenCalledTimes(2)
    expect(renderedSql(queryRaw.mock.calls[0]).sql).toBe("SELECT pg_try_advisory_lock($1::bigint) AS acquired")
    expect(renderedSql(queryRaw.mock.calls[1]).sql).toBe("SELECT pg_advisory_unlock($1::bigint)")
    expect(renderedSql(queryRaw.mock.calls[0]).values).toEqual([INDEXNOW_LOCK_KEY])
    expect(renderedSql(queryRaw.mock.calls[1]).values).toEqual([INDEXNOW_LOCK_KEY])
    expect(consoleError).not.toHaveBeenCalled()
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
