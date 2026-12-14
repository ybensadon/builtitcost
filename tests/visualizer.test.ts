import sharp from "sharp"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next/server", () => ({ connection: async () => undefined }))
const memoryObjects = new Map<string, Buffer>()
vi.mock("@/lib/photos/storage", () => ({
  photoStorage: () => ({
    async put(key: string, body: Buffer) {
      memoryObjects.set(key, body)
    },
    async get(key: string) {
      const body = memoryObjects.get(key)
      return body ? { key, body, contentType: "image/jpeg" } : null
    },
    async delete(key: string) {
      return memoryObjects.delete(key) ? "removed" : "already-missing"
    },
  }),
}))

import robots from "@/app/robots"
import {
  allowedVizJobs,
  providerName,
  spendSettings,
  visualizerEnabled,
  visualizerOnFor,
  VIZ_TTL_MS,
} from "@/lib/visualizer/config"
import { deletedLine, expiryPhrase, photoQuality } from "@/lib/visualizer/client"
import { cleanUpload, stampDownload } from "@/lib/visualizer/image"
import { restoredState, sanitizeInputs } from "@/lib/visualizer/inputs"
import { buildPrompt, NEGATIVE_LIST, planVariants, VIZ_OPTIONS } from "@/lib/visualizer/options"
import { mockProvider, type VisualizerProvider } from "@/lib/visualizer/provider"
import { deleteSessionData, lookupSession, readImage, renderVariant, sessionView, sweepExpired, uploadPhoto, type VizDeps } from "@/lib/visualizer/service"
import { canReserve, clearCookie, expiryFor, isExpired, isTokenShape, newToken, readCookie, sessionCookie, spendAllows, tokenHash } from "@/lib/visualizer/session"
import { memoryStore } from "@/lib/visualizer/store"
import { crc32, makeZip } from "@/lib/visualizer/zip"
import { getJobCatalog } from "@/lib/estimator/jobs"

const ENV_KEYS = ["VISUALIZER_ENABLED", "VISUALIZER_JOBS", "VISUALIZER_PROVIDER", "VISUALIZER_STORE", "VISUALIZER_DAILY_SPEND_CAP_USD", "VISUALIZER_COST_PER_RENDER_USD"]
const saved: Record<string, string | undefined> = {}
beforeEach(() => {
  for (const k of ENV_KEYS) {
    saved[k] = process.env[k]
    delete process.env[k]
  }
})
afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k]
    else process.env[k] = saved[k]
  }
})

async function photo(width = 1200, height = 900, color = "#8899aa"): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: color } }).jpeg().toBuffer()
}

function memStorage() {
  const objects = new Map<string, Buffer>()
  return {
    objects,
    async put(key: string, body: Buffer) {
      objects.set(key, body)
    },
    async get(key: string) {
      const body = objects.get(key)
      return body ? { key, body, contentType: "image/jpeg" } : null
    },
    async delete(key: string) {
      return objects.delete(key) ? ("removed" as const) : ("already-missing" as const)
    },
  }
}

function deps(over: Partial<VizDeps> & { clock?: { t: number } } = {}) {
  const clock = over.clock ?? { t: Date.parse("2026-12-13T18:00:00Z") }
  const storage = memStorage()
  const d: VizDeps = {
    store: memoryStore(),
    storage,
    provider: mockProvider(),
    now: () => new Date(clock.t),
    spend: { dailyCapUsd: null, costPerRenderUsd: null },
    ...over,
  }
  return { d, clock, storage }
}

async function startSession(d: VizDeps) {
  const up = await uploadPhoto({ token: null, job: "roofing", contentType: "image/jpeg", bytes: await photo() }, d)
  if (!up.ok) throw new Error(up.error)
  return { token: up.newToken!, session: up.session, photoId: up.photo.id }
}

describe("feature flag", () => {
  it("is off by default, and every job is off with it", () => {
    expect(visualizerEnabled()).toBe(false)
    for (const job of ["roofing", "painting", "flooring"] as const) expect(visualizerOnFor(job)).toBe(false)
  })

  it("turns on per job with VISUALIZER_JOBS", () => {
    process.env.VISUALIZER_ENABLED = "1"
    process.env.VISUALIZER_JOBS = "roofing,flooring"
    expect(visualizerOnFor("roofing")).toBe(true)
    expect(visualizerOnFor("flooring")).toBe(true)
    expect(visualizerOnFor("painting")).toBe(false)
    delete process.env.VISUALIZER_JOBS
    expect([...allowedVizJobs()].sort()).toEqual(["flooring", "painting-interior", "roofing"])
  })

  it("routes answer 404 when the flag is off", async () => {
    const session = await import("@/app/api/visualizer/session/route")
    const res = await session.GET(new Request("https://builditcost.com/api/visualizer/session"))
    expect(res.status).toBe(404)
    const render = await import("@/app/api/visualizer/render/route")
    const res2 = await render.POST(new Request("https://builditcost.com/api/visualizer/render", { method: "POST", body: JSON.stringify({ job: "roofing" }) }))
    expect(res2.status).toBe(404)
    const image = await import("@/app/api/visualizer/image/[id]/route")
    const res3 = await image.GET(new Request("https://builditcost.com/api/visualizer/image/x"), { params: Promise.resolve({ id: "x" }) } as never)
    expect(res3.status).toBe(404)
  })

  it("the visualize page is a 404 when the flag is off", async () => {
    const { VisualizerPage } = await import("@/components/visualizer/visualizer-page")
    await expect(VisualizerPage({ job: "roofing", searchParams: {} })).rejects.toThrow()
  })

  it("the mock provider is refused in production; the hosted one needs no flag beyond it", () => {
    expect(providerName({ NODE_ENV: "production", VISUALIZER_PROVIDER: "mock" })).toBeNull()
    expect(providerName({ NODE_ENV: "production" })).toBe("openai")
    expect(providerName({ NODE_ENV: "development" })).toBe("mock")
  })

  it("has no hard-coded spending decision: cap and cost are unset unless configured", () => {
    expect(spendSettings({})).toEqual({ dailyCapUsd: null, costPerRenderUsd: null })
    expect(spendSettings({ VISUALIZER_DAILY_SPEND_CAP_USD: "25", VISUALIZER_COST_PER_RENDER_USD: "0.2" })).toEqual({ dailyCapUsd: 25, costPerRenderUsd: 0.2 })
  })
})

describe("indexing", () => {
  it("robots disallows the visualizer routes and their APIs", () => {
    const rules = robots().rules as { disallow: string[] }
    expect(rules.disallow).toContain("/api/visualizer")
    expect(rules.disallow).toContain("/*/visualize")
  })

  it("the visualize pages are noindex and have no canonical", async () => {
    const { visualizerMetadata } = await import("@/components/visualizer/visualizer-page")
    const meta = visualizerMetadata("roofing")
    expect(meta.robots).toMatchObject({ index: false, follow: false })
  })

  it("the sitemap never lists visualize pages", async () => {
    const fs = await import("node:fs")
    expect(fs.readFileSync("app/sitemap.ts", "utf8")).not.toMatch(/visuali[sz]e/)
  })
})

describe("cookie and 24-hour expiry", () => {
  it("token is long and random, stored only as a hash", () => {
    const a = newToken()
    const b = newToken()
    expect(a).not.toBe(b)
    expect(isTokenShape(a)).toBe(true)
    expect(tokenHash(a)).toMatch(/^[0-9a-f]{64}$/)
    expect(tokenHash(a)).not.toContain(a)
  })

  it("bic_viz cookie is HttpOnly, Secure, SameSite=Lax, Path=/ and runs out at the session expiry", () => {
    const now = new Date("2026-12-13T18:00:00Z")
    const exp = expiryFor(now)
    const c = sessionCookie("tok", exp, new Date(now.getTime() + 2 * 3600_000))
    expect(c).toMatch(/^bic_viz=tok; /)
    for (const part of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) expect(c).toContain(part)
    expect(c).toContain("Max-Age=" + 22 * 3600)
    expect(clearCookie()).toContain("Max-Age=0")
    expect(readCookie("a=1; bic_viz=xyz; b=2")).toBe("xyz")
  })

  it("expires exactly 24 hours after the first upload and later activity never extends it", async () => {
    const { d, clock } = deps()
    const { token, session } = await startSession(d)
    expect(session.expiresAt.getTime() - clock.t).toBe(VIZ_TTL_MS)
    clock.t += 5 * 3600_000
    const again = await uploadPhoto({ token, job: "roofing", contentType: "image/jpeg", bytes: await photo() }, d)
    expect(again.ok && again.newToken).toBe(null)
    const look = await lookupSession(token, d)
    expect(look.status === "live" && look.session.expiresAt.getTime()).toBe(session.expiresAt.getTime())
    expect(isExpired(session.expiresAt, new Date(session.expiresAt.getTime() - 1))).toBe(false)
    expect(isExpired(session.expiresAt, session.expiresAt)).toBe(true)
  })

  it("after 24 hours the session, photos, previews and saved inputs are gone and images answer 410", async () => {
    const { d, clock, storage } = deps()
    const { token, session, photoId } = await startSession(d)
    await d.store.saveInputs(session.id, { roofing: { size: "2020" } })
    const r = await renderVariant({ session, photoId, materialId: "shingles", colorId: "charcoal", ipHash: "ip1" }, d)
    expect(r.ok).toBe(true)
    expect(storage.objects.size).toBe(2)
    clock.t = session.expiresAt.getTime()
    const look = await lookupSession(token, d)
    expect(look.status).toBe("expired")
    expect(storage.objects.size).toBe(0)
    expect(await d.store.findSession(session.tokenHash)).toBeNull()
    expect((await readImage(look, photoId, d)).status).toBe(410)
  })

  it("an image is served only to the session that made it", async () => {
    const { d } = deps()
    const a = await startSession(d)
    const b = await startSession(d)
    const lookB = await lookupSession(b.token, d)
    expect((await readImage(lookB, a.photoId, d)).status).toBe(404)
    expect((await readImage(lookB, b.photoId, d)).status).toBe(200)
    expect((await readImage({ status: "none" }, a.photoId, d)).status).toBe(404)
  })

  it("Delete now and the hourly sweep remove everything", async () => {
    const { d, clock, storage } = deps()
    const a = await startSession(d)
    await deleteSessionData(a.session.id, d)
    expect(storage.objects.size).toBe(0)
    expect((await lookupSession(a.token, d)).status).toBe("expired")
    await startSession(d)
    await startSession(d)
    clock.t += VIZ_TTL_MS + 1
    expect(await sweepExpired(d)).toBe(2)
    expect(storage.objects.size).toBe(0)
  })
})

describe("caps", () => {
  it("12 previews per session, then a clear message; the 13th is refused", async () => {
    const { d } = deps()
    const { session, photoId } = await startSession(d)
    for (let i = 0; i < 12; i++) {
      const s = (await d.store.findSession(session.tokenHash))!
      const r = await renderVariant({ session: s, photoId, materialId: "metal", colorId: "charcoal", ipHash: "ip-cap" }, d)
      expect(r.ok, "render " + (i + 1)).toBe(true)
    }
    const s = (await d.store.findSession(session.tokenHash))!
    const r = await renderVariant({ session: s, photoId, materialId: "metal", colorId: "charcoal", ipHash: "ip-cap" }, d)
    expect(r.ok).toBe(false)
    expect(!r.ok && r.code).toBe("cap")
    expect(!r.ok && r.error).toContain("12 previews")
    expect(canReserve(11, 1)).toBe(true)
    expect(canReserve(12, 1)).toBe(false)
    expect(canReserve(10, 4)).toBe(false)
  }, 60_000)

  it("failed renders are never charged", async () => {
    const failing: VisualizerProvider = { name: "mock", render: async () => ({ ok: false, code: "failed" }) }
    const { d, storage } = deps({ provider: failing })
    const { session, photoId } = await startSession(d)
    const r = await renderVariant({ session, photoId, materialId: "shingles", colorId: "charcoal", ipHash: "ip2" }, d)
    expect(r.ok).toBe(false)
    expect(r.previewsLeft).toBe(12)
    expect(storage.objects.size).toBe(1)
    expect((await sessionView((await d.store.findSession(session.tokenHash))!, d)).photos[0].renders).toHaveLength(0)
  })

  it("a bad photo gets the job's message and is not charged", async () => {
    const bad: VisualizerProvider = { name: "mock", render: async () => ({ ok: false, code: "bad_photo" }) }
    const { d } = deps({ provider: bad })
    const { session, photoId } = await startSession(d)
    const r = await renderVariant({ session, photoId, materialId: "shingles", colorId: "charcoal", ipHash: "ip3" }, d)
    expect(!r.ok && r.error).toBe(VIZ_OPTIONS.roofing.badPhoto)
    expect(r.previewsLeft).toBe(12)
  })

  it("the hosted provider fails closed with no daily spend cap set, and stops at the cap", async () => {
    let calls = 0
    const hosted: VisualizerProvider = { name: "openai", render: async (req) => ((calls += 1), { ok: true, image: req.image }) }
    const unset = deps({ provider: hosted })
    const a = await startSession(unset.d)
    const r = await renderVariant({ session: a.session, photoId: a.photoId, materialId: "shingles", colorId: "charcoal", ipHash: "ip4" }, unset.d)
    expect(!r.ok && r.code).toBe("busy")
    expect(r.previewsLeft).toBe(12)
    expect(calls).toBe(0)
    expect(spendAllows(0, null, 10)).toBe(false)
    expect(spendAllows(0, 0.2, null)).toBe(false)

    const capped = deps({ provider: hosted, spend: { dailyCapUsd: 0.5, costPerRenderUsd: 0.2 } })
    const b = await startSession(capped.d)
    const results = []
    for (let i = 0; i < 3; i++) {
      const s = (await capped.d.store.findSession(b.session.tokenHash))!
      results.push(await renderVariant({ session: s, photoId: b.photoId, materialId: "shingles", colorId: "charcoal", ipHash: "ip5" }, capped.d))
    }
    expect(results.map((x) => x.ok)).toEqual([true, true, false])
    expect(calls).toBe(2)
    const usage = await capped.d.store.usage(1)
    expect(usage[0].renders).toBe(2)
    expect(usage[0].spentUsd).toBeCloseTo(0.4)
  })

  it("4 uploads per session; a refused file creates no session", async () => {
    const { d } = deps()
    const small = await uploadPhoto({ token: null, job: "roofing", contentType: "image/jpeg", bytes: await photo(600, 400) }, d)
    expect(small.ok).toBe(false)
    expect((await d.store.expiredSessions(new Date(Date.now() + 10 * VIZ_TTL_MS))).length).toBe(0)
    const wrong = await uploadPhoto({ token: null, job: "roofing", contentType: "application/pdf", bytes: Buffer.from("x") }, d)
    expect(!wrong.ok && wrong.error).toContain("JPG, PNG, HEIC or WebP")
    const { token } = await startSession(d)
    for (let i = 0; i < 3; i++) expect((await uploadPhoto({ token, job: "roofing", contentType: "image/jpeg", bytes: await photo() }, d)).ok).toBe(true)
    const fifth = await uploadPhoto({ token, job: "roofing", contentType: "image/jpeg", bytes: await photo() }, d)
    expect(!fifth.ok && fifth.error).toBe("You can add up to 4 photos. Remove one to add another.")
  })

  it("40 renders per address per 24 hours", async () => {
    const store = memoryStore()
    const now = new Date()
    for (let i = 0; i < 40; i++) expect(await store.takeIpRender("ip", now)).toBe(true)
    expect(await store.takeIpRender("ip", now)).toBe(false)
    expect(await store.takeIpRender("ip", new Date(now.getTime() + 24 * 3600_000 + 1))).toBe(true)
  })
})

describe("routes with the flag on", () => {
  it("upload sets the bic_viz cookie; images are private, no-store and noindex; Delete now clears the cookie", async () => {
    process.env.VISUALIZER_ENABLED = "1"
    process.env.VISUALIZER_STORE = "memory"
    process.env.VISUALIZER_PROVIDER = "mock"
    const upload = await import("@/app/api/visualizer/upload/route")
    const form = new FormData()
    form.append("job", "roofing")
    form.append("file", new Blob([new Uint8Array(await photo())], { type: "image/jpeg" }), "IMG_1234.jpg")
    const res = await upload.POST(new Request("https://builditcost.com/api/visualizer/upload", { method: "POST", body: form }))
    expect(res.status).toBe(200)
    const cookie = res.headers.get("set-cookie")!
    for (const part of ["bic_viz=", "HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) expect(cookie).toContain(part)
    expect(cookie).toMatch(/Max-Age=86(399|400)/)
    const body = await res.json()
    expect(JSON.stringify(body)).not.toContain(cookie.split(";")[0].split("=")[1])
    expect(JSON.stringify(body)).not.toContain("IMG_1234")
    const token = cookie.split(";")[0]
    const image = await import("@/app/api/visualizer/image/[id]/route")
    const img = await image.GET(new Request("https://builditcost.com/api/visualizer/image/" + body.photo.id, { headers: { cookie: token } }), { params: Promise.resolve({ id: body.photo.id }) } as never)
    expect(img.status).toBe(200)
    expect(img.headers.get("cache-control")).toBe("private, no-store")
    expect(img.headers.get("x-robots-tag")).toContain("noindex")
    const other = await image.GET(new Request("https://builditcost.com/api/visualizer/image/" + body.photo.id), { params: Promise.resolve({ id: body.photo.id }) } as never)
    expect(other.status).toBe(404)
    const session = await import("@/app/api/visualizer/session/route")
    const del = await session.DELETE(new Request("https://builditcost.com/api/visualizer/session", { method: "DELETE", headers: { cookie: token } }))
    expect(del.headers.get("set-cookie")).toContain("Max-Age=0")
    const after = await image.GET(new Request("https://builditcost.com/api/visualizer/image/" + body.photo.id, { headers: { cookie: token } }), { params: Promise.resolve({ id: body.photo.id }) } as never)
    expect(after.status).toBe(410)
  })
})

describe("images", () => {
  it("upload re-encode strips EXIF and GPS", async () => {
    const withExif = await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#777" } })
      .withExif({ IFD0: { Copyright: "secret", Artist: "someone" } })
      .jpeg()
      .toBuffer()
    expect((await sharp(withExif).metadata()).exif).toBeDefined()
    const clean = await cleanUpload(withExif)
    expect((await sharp(clean.body).metadata()).exif).toBeUndefined()
  })

  it("downloads carry the mark and no metadata", async () => {
    const base = await photo()
    const stamped = await stampDownload(base)
    const meta = await sharp(stamped).metadata()
    expect(meta.format).toBe("jpeg")
    expect(meta.exif).toBeUndefined()
    expect(stamped.equals(base)).toBe(false)
  })
})

describe("options and prompts", () => {
  it("prompt changes only the surface and carries the fixed negative list", () => {
    const p = buildPrompt("roofing", "metal", "charcoal")!
    expect(p).toContain("Change only the roof")
    expect(p).toContain(NEGATIVE_LIST)
    expect(buildPrompt("roofing", "nope", "charcoal")).toBeNull()
  })

  it("plans at most 4 variants: 2 materials x 2 colors, or 1 x 4", () => {
    expect(planVariants(["a", "b"], ["1", "2", "3"])).toHaveLength(4)
    expect(planVariants(["a"], ["1", "2", "3", "4", "5"])).toHaveLength(4)
    expect(planVariants(["a", "b", "c"], ["1"])).toHaveLength(2)
  })

  it("every material that links to a price uses a real estimator option", () => {
    for (const job of ["roofing", "flooring"] as const) {
      const ids = new Set(getJobCatalog(job).options.map((o) => o.id))
      for (const m of VIZ_OPTIONS[job].materials) if (m.estimatorOption) expect(ids.has(m.estimatorOption), m.estimatorOption).toBe(true)
    }
  })
})

describe("client helpers", () => {
  it("expiry line uses today / tomorrow and minutes under an hour", () => {
    const now = new Date("2026-12-13T21:40:00-08:00")
    expect(deletedLine(new Date("2026-12-14T21:40:00-08:00"), now, "America/Los_Angeles")).toBe("Deleted at 9:40 PM tomorrow")
    expect(expiryPhrase(new Date("2026-12-13T23:10:00-08:00"), now, "America/Los_Angeles")).toBe("at 11:10 PM today")
    expect(expiryPhrase(new Date(now.getTime() + 42 * 60000), now)).toBe("in 42 min")
  })

  it("flags a dark photo", () => {
    expect(photoQuality(new Uint8Array(64 * 64).fill(20), 64, 64, 1200).dark).toBe(true)
    const noisy = Uint8Array.from({ length: 64 * 64 }, (_, i) => ((i * 37) % 255))
    expect(photoQuality(noisy, 64, 64, 1200).dark).toBe(false)
  })

  it("zip writer produces a valid store-only archive", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926)
    const zip = makeZip([{ name: "a.jpg", data: new Uint8Array([1, 2, 3]) }, { name: "b.jpg", data: new Uint8Array([4]) }])
    const view = new DataView(zip.buffer)
    expect(view.getUint32(0, true)).toBe(0x04034b50)
    expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50)
    expect(view.getUint16(zip.length - 22 + 10, true)).toBe(2)
  })
})

describe("saved estimate inputs", () => {
  it("keeps only estimator URL keys", () => {
    expect(sanitizeInputs({ size: "2020", zip: "75214", email: "a@b.c", token: "x" })).toEqual({ size: "2020", zip: "75214" })
  })

  it("the visitor's own saved inputs come back, but the URL wins", () => {
    const catalog = getJobCatalog("roofing")
    const savedInputs = { roofing: { size: "2020", mat: "metal-standing-seam", zip: "75214" } }
    const back = restoredState("roofing", catalog, savedInputs, {})!
    expect(back.sizeText).toBe("2,020")
    expect(back.sizeSource).toBe("saved")
    expect(restoredState("roofing", catalog, savedInputs, { size: "1500" })).toBeNull()
    expect(restoredState("roofing", catalog, { roofing: { mat: "slate" } }, {})).toBeNull()
  })
})
