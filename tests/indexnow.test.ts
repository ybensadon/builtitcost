import fs from "fs"
import path from "path"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  INDEXNOW_BASE_URL,
  INDEXNOW_ENDPOINT,
  INDEXNOW_FILE_KEY,
  INDEXNOW_HOST,
  INDEXNOW_SEED_PATHS,
  canonicalIndexNowUrl,
  canonicalizeUrlList,
  diffIndexNowUrls,
  indexNowKeyLocation,
  indexNowSeedUrls,
  submitIndexNow,
} from "@/lib/indexnow"
import { NextRequest } from "next/server"
import { proxy, shouldBypassSlugCheck } from "@/proxy"
import { shouldAutoPing, syncIndexNow, type IndexNowRuntime } from "@/lib/indexnow-startup"

const ROOT = process.cwd()

describe("IndexNow key file", () => {
  it("is a 32-character hex key whose filename matches its body", () => {
    expect(INDEXNOW_FILE_KEY).toMatch(/^[0-9a-f]{32}$/)
    const file = path.join(ROOT, "public", `${INDEXNOW_FILE_KEY}.txt`)
    expect(fs.existsSync(file)).toBe(true)
    expect(fs.readFileSync(file, "utf8").trim()).toBe(INDEXNOW_FILE_KEY)
    expect(indexNowKeyLocation()).toBe(`${INDEXNOW_BASE_URL}/${INDEXNOW_FILE_KEY}.txt`)
  })
})

describe("proxy slug checks and the key file", () => {
  it("does not run the slug 404 matcher on /<key>.txt", () => {
    const source = fs.readFileSync(path.join(ROOT, "proxy.ts"), "utf8")
    expect(shouldBypassSlugCheck(`/${INDEXNOW_FILE_KEY}.txt`)).toBe(true)
    expect(shouldBypassSlugCheck("/robots.txt")).toBe(true)
    expect(shouldBypassSlugCheck("/guides/interior-painting-cost-by-room")).toBe(false)
    expect(source).toContain("shouldBypassSlugCheck")
    const matcher = source.match(/matcher:\s*\[([\s\S]*?)\]/)
    expect(matcher).toBeTruthy()
    expect(matcher![1]).not.toMatch(/\\.txt/)
    expect(matcher![1]).toContain("_next/static")
    expect(matcher![1]).toContain("_next/image")
    expect(matcher![1]).toContain("favicon.ico")
    expect(matcher![1]).toContain("api/health")
    expect(source).toContain('matchSlug(pathname, "/guides/")')
    expect(source).toContain('matchSlug(pathname, "/estimates/")')
    expect(source).toContain('matchSlug(pathname, "/tools/")')
    expect(source).toContain('matchSlug(pathname, "/locations/")')
  })

  it("lets section share images through and still 404s an unknown slug", async () => {
    const images = [
      "/estimates/opengraph-image.png",
      "/guides/opengraph-image.png",
      "/tools/opengraph-image.png",
      "/estimates/opengraph-image.png?opengraph-image.1_jsy0h7hycl4.png",
      "/guides/twitter-image.png",
      "/tools/icon.ico",
      "/estimates/apple-icon.png",
    ]
    for (const path of images) {
      const response = await runProxy(path)
      expect(response.headers.get("x-middleware-next"), path).toBe("1")
      expect(response.status, path).not.toBe(404)
    }

    const known = await runProxy("/guides/interior-painting-cost-by-room")
    expect(known.headers.get("x-middleware-next")).toBe("1")

    const missingGuide = await runProxy("/guides/not-a-real-guide-slug")
    expect(missingGuide.status).toBe(404)
    expect(await missingGuide.text()).toContain("Page not found")

    const missingTool = await runProxy("/tools/not-a-real-tool-slug")
    expect(missingTool.status).toBe(404)
    expect(shouldBypassSlugCheck("/guides/not-a-real-guide-slug")).toBe(false)

    const dotted = await runProxy("/guides/not-a-real-guide.png")
    expect(dotted.status).toBe(404)
    expect(await dotted.text()).toContain("Page not found")
  })
})

function runProxy(path: string) {
  const request = new NextRequest(new URL(path, "https://builditcost.com"))
  return proxy(request, { waitUntil() {} } as never)
}

describe("canonicalIndexNowUrl", () => {
  it("rewrites paths, www, and localhost to the apex host", () => {
    expect(canonicalIndexNowUrl("/guides/interior-painting-cost-by-room")).toBe(
      "https://builditcost.com/guides/interior-painting-cost-by-room",
    )
    expect(canonicalIndexNowUrl("https://www.builditcost.com/guides/hvac-replacement-cost-by-system/")).toBe(
      "https://builditcost.com/guides/hvac-replacement-cost-by-system",
    )
    expect(canonicalIndexNowUrl("http://localhost:4317/guides/bathroom-remodel-cost-breakdown")).toBe(
      "https://builditcost.com/guides/bathroom-remodel-cost-breakdown",
    )
    expect(canonicalIndexNowUrl("https://builditcost.com/")).toBe("https://builditcost.com/")
  })

  it("rejects other hosts and empty input", () => {
    expect(canonicalIndexNowUrl("https://evil.example/guides/foo")).toBeNull()
    expect(canonicalIndexNowUrl("")).toBeNull()
    expect(canonicalizeUrlList(["/a", "/a", "https://evil.example/a", "/b"]).length).toBe(2)
  })
})

describe("diffIndexNowUrls", () => {
  const painting = "https://builditcost.com/guides/interior-painting-cost-by-room"
  const hvac = "https://builditcost.com/guides/hvac-replacement-cost-by-system"
  const kitchen = "https://builditcost.com/kitchen-remodel-cost"

  it("pings only the seed list on a first run and still stores the full snapshot", () => {
    const diff = diffIndexNowUrls(
      [
        { url: painting, lastModified: "2026-12-06" },
        { url: kitchen, lastModified: "2026-12-01" },
        { url: "http://localhost:4317/guides/hvac-replacement-cost-by-system", lastModified: "2026-12-06" },
      ],
      null,
    )
    expect(diff.firstRun).toBe(true)
    expect(diff.toPing).toEqual(indexNowSeedUrls())
    expect(diff.toPing).toHaveLength(INDEXNOW_SEED_PATHS.length)
    expect(diff.toPing).not.toContain(kitchen)
    expect(diff.snapshot[painting]).toBe("2026-12-06")
    expect(diff.snapshot[kitchen]).toBe("2026-12-01")
    expect(diff.snapshot[hvac]).toBe("2026-12-06")
  })

  it("pings new, changed, and deleted URLs, and pings nothing when the snapshot matches", () => {
    const previous = {
      [painting]: "2026-12-06",
      [kitchen]: "2026-12-01",
    }
    const unchanged = diffIndexNowUrls(
      [
        { url: painting, lastModified: "2026-12-06" },
        { url: kitchen, lastModified: "2026-12-01" },
      ],
      previous,
    )
    expect(unchanged.firstRun).toBe(false)
    expect(unchanged.toPing).toEqual([])

    const changed = diffIndexNowUrls(
      [
        { url: painting, lastModified: "2026-12-07" },
        { url: hvac, lastModified: "2026-12-06" },
      ],
      previous,
    )
    expect(changed.toPing).toEqual([painting, hvac, kitchen])
  })
})

describe("submitIndexNow", () => {
  it("posts host, key, keyLocation, and urlList, and never throws", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 200, text: async () => "ok" })
    const result = await submitIndexNow(
      ["/guides/interior-painting-cost-by-room", "https://evil.example/nope"],
      { fetch: fetchMock },
    )
    expect(result).toMatchObject({ ok: true, status: 200, submitted: 1 })
    expect(result.urlList).toEqual(["https://builditcost.com/guides/interior-painting-cost-by-room"])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [endpoint, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(endpoint).toBe(INDEXNOW_ENDPOINT)
    expect(init.method).toBe("POST")
    const body = JSON.parse(String(init.body))
    expect(body).toEqual({
      host: INDEXNOW_HOST,
      key: INDEXNOW_FILE_KEY,
      keyLocation: indexNowKeyLocation(),
      urlList: ["https://builditcost.com/guides/interior-painting-cost-by-room"],
    })
  })

  it("returns ok without calling the network when there are no valid URLs", async () => {
    const fetchMock = vi.fn()
    const result = await submitIndexNow(["https://example.com/x"], { fetch: fetchMock })
    expect(result).toMatchObject({ ok: true, submitted: 0 })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("treats HTTP errors and timeouts as failures and does not throw", async () => {
    const httpFail = await submitIndexNow(["/guides/kitchen-remodel-cost-breakdown"], {
      fetch: vi.fn().mockResolvedValue({ status: 403, text: async () => "invalid key" }),
    })
    expect(httpFail.ok).toBe(false)
    expect(httpFail.status).toBe(403)
    expect(httpFail.error).toMatch(/403/)
    expect(httpFail.submitted).toBe(0)

    const fetchMock = vi.fn().mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_, reject) => {
        const signal = init.signal
        if (!signal) throw new Error("missing abort signal")
        signal.addEventListener("abort", () => {
          const err = new Error("aborted")
          err.name = "AbortError"
          reject(err)
        })
      })
    })
    const timedOut = await submitIndexNow(["/guides/kitchen-remodel-cost-breakdown"], {
      fetch: fetchMock,
      timeoutMs: 20,
    })
    expect(timedOut.ok).toBe(false)
    expect(timedOut.error).toMatch(/timeout/)
  })
})

describe("shouldAutoPing", () => {
  it("stays off during builds, locally, and when disabled, and is on for Render production", () => {
    expect(shouldAutoPing({ NODE_ENV: "production" })).toBe(false)
    expect(shouldAutoPing({ NODE_ENV: "production", RENDER: "true", INDEXNOW_DISABLE: "1" })).toBe(false)
    expect(shouldAutoPing({ NODE_ENV: "production", RENDER: "true", NEXT_PHASE: "phase-production-build" })).toBe(false)
    expect(shouldAutoPing({ NODE_ENV: "development", RENDER: "true" })).toBe(false)
    expect(shouldAutoPing({ NODE_ENV: "production", RENDER: "true" })).toBe(true)
    expect(shouldAutoPing({ NODE_ENV: "production", INDEXNOW_AUTO: "1" })).toBe(true)
  })
})

function memoryRuntime(options: {
  sitemap: { url: string; lastModified: string }[]
  snapshot?: Record<string, string> | null
  submitOk?: boolean
  keyLive?: boolean
  lock?: boolean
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
    tryLock: async () => options.lock ?? true,
    unlock: async () => {
      state.unlocked += 1
    },
    submit: async (urls) => {
      state.submitted.push(urls)
      return options.submitOk === false
        ? { ok: false, submitted: 0, error: "boom", urlList: urls }
        : { ok: true, status: 200, submitted: urls.length, urlList: urls }
    },
    waitUntilKeyLive: async () => options.keyLive ?? true,
  }
  return { runtime, state }
}

describe("syncIndexNow", () => {
  const seed = indexNowSeedUrls()
  const sitemap = [
    { url: "https://builditcost.com/guides/interior-painting-cost-by-room", lastModified: "2026-12-06" },
    { url: "https://builditcost.com/kitchen-remodel-cost", lastModified: "2026-12-01" },
  ]

  it("on a first run pings the seed list once, saves a snapshot, and does not ping again on restart", async () => {
    const first = memoryRuntime({ sitemap, snapshot: null })
    const firstResult = await syncIndexNow(first.runtime)
    expect(firstResult).toMatchObject({ firstRun: true, submitOk: true, pinged: seed })
    expect(first.state.submitted).toHaveLength(1)
    expect(first.state.saved).toHaveLength(1)
    expect(first.state.unlocked).toBe(1)
    expect(Object.keys(first.state.snapshot ?? {})).toContain("https://builditcost.com/kitchen-remodel-cost")

    const restart = memoryRuntime({ sitemap, snapshot: first.state.snapshot })
    const second = await syncIndexNow(restart.runtime)
    expect(second).toMatchObject({ firstRun: false, pinged: [], submitOk: true })
    expect(restart.state.submitted).toHaveLength(0)
  })

  it("skips the first-run seed ping when the public key is not live and does not save a snapshot", async () => {
    const run = memoryRuntime({ sitemap, snapshot: null, keyLive: false })
    const result = await syncIndexNow(run.runtime)
    expect(result).toMatchObject({ firstRun: true, skipped: "key-not-live", pinged: [] })
    expect(run.state.submitted).toHaveLength(0)
    expect(run.state.saved).toHaveLength(0)
    expect(run.state.snapshot).toBeNull()
  })

  it("does not update the snapshot when submit fails, so a later start can retry", async () => {
    const run = memoryRuntime({ sitemap, snapshot: null, submitOk: false })
    const result = await syncIndexNow(run.runtime)
    expect(result.submitOk).toBe(false)
    expect(run.state.saved).toHaveLength(0)
    expect(run.state.snapshot).toBeNull()
  })

  it("skips work when the advisory lock is held and still pings changed URLs later", async () => {
    const locked = memoryRuntime({ sitemap, snapshot: null, lock: false })
    const skipped = await syncIndexNow(locked.runtime)
    expect(skipped.skipped).toBe("lock")
    expect(locked.state.submitted).toHaveLength(0)
    expect(locked.state.unlocked).toBe(0)

    const previous = {
      "https://builditcost.com/guides/interior-painting-cost-by-room": "2026-12-01",
      "https://builditcost.com/kitchen-remodel-cost": "2026-12-01",
    }
    const changed = memoryRuntime({ sitemap, snapshot: previous })
    const result = await syncIndexNow(changed.runtime)
    expect(result.firstRun).toBe(false)
    expect(result.pinged).toEqual(["https://builditcost.com/guides/interior-painting-cost-by-room"])
    expect(changed.state.saved).toHaveLength(1)
  })
})

describe("instrumentation hook", () => {
  it("does not block server start on the IndexNow sync", () => {
    const source = fs.readFileSync(path.join(ROOT, "instrumentation.ts"), "utf8")
    expect(source).toContain("void import")
    expect(source).toContain("runIndexNowOnStartup")
    expect(source).toContain("phase-production-build")
    expect(source).not.toMatch(/await import\("\.\/lib\/indexnow-startup"\)/)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
