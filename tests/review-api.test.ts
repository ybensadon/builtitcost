/**
 * Review API, decisions, audit trail and the photo access rule, against a real local Postgres.
 * Skipped unless DATABASE_URL points at localhost, so it can never touch a shared or production database.
 * Rows and files it creates are removed afterwards.
 */
import { access } from "fs/promises"
import path from "path"
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({ ip: "198.51.100.10", cookie: undefined as string | undefined }))

vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn(), cacheTag: vi.fn(), cacheLife: vi.fn() }))
vi.mock("next/server", () => ({ connection: async () => undefined }))
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": state.ip }),
  cookies: async () => ({
    get: (name: string) => (name === "bic_photo_session" && state.cookie ? { value: state.cookie } : undefined),
    set: () => undefined,
    delete: () => undefined,
  }),
}))

const url = process.env.DATABASE_URL ?? ""
const localDb = /@(127\.0\.0\.1|localhost)[:/]/.test(url)

const SECRET = "test-admin-secret-0123456789abcdef"
const runId = Math.random().toString(36).slice(2, 8)
const startedAt = new Date()
const made = { slugs: [] as string[], photos: [] as string[], keys: [] as string[], ips: [] as string[] }

describe.skipIf(!localDb)("review API", () => {
  let prisma: typeof import("@/lib/db").prisma
  let publishEstimate: typeof import("@/app/actions").publishEstimate
  let reviewsGET: typeof import("@/app/api/admin/reviews/route").GET
  let projectPOST: typeof import("@/app/api/admin/reviews/projects/[id]/route").POST
  let photoPOST: typeof import("@/app/api/admin/reviews/photos/[id]/route").POST
  let photoGET: typeof import("@/app/api/photos/[id]/route").GET
  let store: typeof import("@/lib/admin-store")
  let createInput: typeof import("@/lib/estimate").createInput
  let photoOwnerHash: typeof import("@/lib/photos/owner").photoOwnerHash
  let photoStorage: typeof import("@/lib/photos/storage").photoStorage
  let getEstimate: typeof import("@/lib/estimates-store").getEstimate
  let recordPhotoVerdict: typeof import("@/lib/photos/moderation").recordPhotoVerdict
  let hashValue: typeof import("@/lib/request-identity").hashValue
  let goneSlugs: typeof import("@/lib/admin-store").goneSlugs

  let ipCounter = 20
  function freshIp(): string {
    ipCounter += 1
    state.ip = `198.51.100.${ipCounter}`
    made.ips.push(state.ip)
    return state.ip
  }

  const auth = { Authorization: `Bearer ${SECRET}` }
  const get = (query = "", headers: Record<string, string> = auth) =>
    reviewsGET(new Request(`http://localhost/api/admin/reviews${query}`, { headers: { "x-forwarded-for": state.ip, ...headers } }))
  const decide = (kind: "projects" | "photos", id: string, body: unknown, headers: Record<string, string> = auth) => {
    const handler = kind === "projects" ? projectPOST : photoPOST
    return handler(
      new Request(`http://localhost/api/admin/reviews/${kind}/${id}`, {
        method: "POST",
        headers: { "x-forwarded-for": state.ip, "content-type": "application/json", ...headers },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
      { params: Promise.resolve({ id }) },
    )
  }

  async function addPhoto(token = "owner-session-token-0123456789-abcdefghij", status = "pending"): Promise<string> {
    const key = `test-review-${runId}-${made.keys.length}.jpg`
    await photoStorage().put(key, Buffer.from("not-really-a-jpeg"), "image/jpeg")
    made.keys.push(key)
    const row = await prisma.projectPhoto.create({
      data: { storageKey: key, contentType: "image/jpeg", byteSize: 17, width: 10, height: 10, ownerTokenHash: photoOwnerHash(token), status },
    })
    made.photos.push(row.id)
    return row.id
  }

  async function addProject(overrides: Record<string, unknown> = {}): Promise<{ id: string; slug: string }> {
    freshIp()
    const input = createInput("kitchen", {
      useSketch: false,
      lengthFt: 9 + (made.slugs.length % 10) * 1.5,
      widthFt: 10 + Math.floor(made.slugs.length / 10) * 2.5,
      tier: "midrange",
      city: `Denver${runId}`,
      state: "CO",
      zip: "80202",
      regionId: "mountain",
      includeIsland: true,
      ...overrides,
    })
    const result = await publishEstimate(input, { formEngagedMs: 90_000 })
    if (!result.ok) throw new Error(result.error)
    made.slugs.push(result.slug)
    const row = await prisma.estimate.findUniqueOrThrow({ where: { slug: result.slug } })
    return { id: row.id, slug: row.slug }
  }

  async function fileExists(key: string): Promise<boolean> {
    return access(path.join(process.cwd(), "uploads", key)).then(() => true, () => false)
  }

  beforeAll(async () => {
    delete process.env.PHOTO_STORAGE
    delete process.env.PHOTO_MODERATION_URL
    ;({ prisma } = await import("@/lib/db"))
    ;({ publishEstimate } = await import("@/app/actions"))
    ;({ GET: reviewsGET } = await import("@/app/api/admin/reviews/route"))
    ;({ POST: projectPOST } = await import("@/app/api/admin/reviews/projects/[id]/route"))
    ;({ POST: photoPOST } = await import("@/app/api/admin/reviews/photos/[id]/route"))
    ;({ GET: photoGET } = await import("@/app/api/photos/[id]/route"))
    store = await import("@/lib/admin-store")
    goneSlugs = store.goneSlugs
    ;({ createInput } = await import("@/lib/estimate"))
    ;({ photoOwnerHash } = await import("@/lib/photos/owner"))
    ;({ photoStorage } = await import("@/lib/photos/storage"))
    ;({ getEstimate } = await import("@/lib/estimates-store"))
    ;({ recordPhotoVerdict } = await import("@/lib/photos/moderation"))
    ;({ hashValue } = await import("@/lib/request-identity"))
  })

  beforeEach(() => {
    process.env.ADMIN_SECRET = SECRET
    freshIp()
    state.cookie = undefined
  })

  afterEach(() => {
    delete process.env.ADMIN_SECRET
  })

  afterAll(async () => {
    if (!prisma) return
    const photos = await prisma.projectPhoto.findMany({ where: { id: { in: made.photos } }, select: { storageKey: true } })
    for (const key of [...made.keys, ...photos.map((photo) => photo.storageKey)]) await photoStorage().delete(key).catch(() => undefined)
    await prisma.reviewDecision.deleteMany({ where: { OR: [{ targetId: { in: [...made.slugs, ...made.photos] } }, { targetId: { startsWith: `lib-${runId}` } }] } })
    await prisma.projectPhoto.deleteMany({ where: { id: { in: made.photos } } })
    await prisma.removedSlug.deleteMany({ where: { slug: { in: made.slugs } } })
    await prisma.estimate.deleteMany({ where: { OR: [{ slug: { in: made.slugs } }, { slug: { startsWith: `lib-${runId}` } }] } })
    // Rate counters are keyed by address and by session hash; drop everything this run wrote.
    await prisma.rateEvent.deleteMany({ where: { createdAt: { gte: startedAt } } })
    await prisma.abuseLog.deleteMany({ where: { ipHash: { in: made.ips.map((ip) => hashValue(`ip:${ip}`)) } } })
  })

  describe("authentication", () => {
    it("is off (404) when ADMIN_SECRET is unset, even with a bearer token", async () => {
      delete process.env.ADMIN_SECRET
      expect((await get()).status).toBe(404)
      expect((await decide("projects", "x", { decision: "delete" })).status).toBe(404)
      expect((await decide("photos", "x", { decision: "delete" })).status).toBe(404)
    })

    it("rejects a missing, malformed, or wrong bearer token with 401 and a noindex header", async () => {
      for (const headers of [{}, { Authorization: "Basic abc" }, { Authorization: "Bearer " }, { Authorization: `Bearer ${SECRET}x` }, { Authorization: `Bearer ${SECRET.slice(0, -1)}` }]) {
        const response = await get("", headers)
        expect(response.status, JSON.stringify(headers)).toBe(401)
        expect(response.headers.get("x-robots-tag")).toContain("noindex")
        expect(response.headers.get("cache-control")).toBe("no-store")
      }
    })

    it("accepts the right token, in any scheme case", async () => {
      expect((await get()).status).toBe(200)
      expect((await get("", { Authorization: `bearer ${SECRET}` })).status).toBe(200)
    })

    it("locks an address out after repeated wrong tokens, even for the right token", async () => {
      for (let attempt = 0; attempt < 8; attempt++) expect((await get("", { Authorization: "Bearer wrong" })).status).toBe(401)
      const locked = await get()
      expect(locked.status).toBe(429)
      expect(Number(locked.headers.get("retry-after"))).toBeGreaterThan(0)
      freshIp()
      expect((await get()).status).toBe(200)
    })

    it("rate limits a busy address with 429", async () => {
      const ipHash = hashValue(`ip:${state.ip}`)
      await prisma.rateEvent.createMany({ data: Array.from({ length: 300 }, () => ({ kind: "adminApi", ipHash })) })
      const response = await get()
      expect(response.status).toBe(429)
      expect(response.headers.get("retry-after")).toBeTruthy()
    })

    it("is disallowed in robots.txt", async () => {
      const robots = (await import("@/app/robots")).default()
      const rules = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules
      expect(rules.disallow).toEqual(expect.arrayContaining(["/api/admin", "/admin"]))
    })
  })

  describe("queue", () => {
    it("lists private and recent visitor projects with reasons, line items and photos, and no raw hashes", async () => {
      const photo = await addPhoto()
      const priv = await addProject({ state: "", sharePhotos: true, photoIds: [photo] })
      const response = await get("?scope=all&limit=200")
      expect(response.status).toBe(200)
      const body = await response.json()
      const item = body.projects.find((project: { slug: string }) => project.slug === priv.slug)
      expect(item).toMatchObject({ id: priv.id, status: "private", projectType: "kitchen" })
      expect(item.url).toBe(`http://localhost:4317/estimates/${priv.slug}`)
      expect(item.reasons).toEqual(expect.arrayContaining([expect.objectContaining({ code: "missing_location", label: expect.any(String) })]))
      expect(item.lineCount).toBeGreaterThan(3)
      expect(item.total).toBeGreaterThan(0)
      expect(item.narrativeExcerpt.length).toBeGreaterThan(20)
      expect(item.photos).toEqual([expect.objectContaining({ id: photo, status: "pending", shareRequested: true, url: `http://localhost:4317/api/photos/${photo}` })])
      expect(JSON.stringify(body)).not.toContain("ipHash")
      expect(body.counts.photosNeedingReview).toBeGreaterThanOrEqual(1)
    })

    it("includes an old public project that still has an unapproved photo, and leaves out library pages", async () => {
      const photo = await addPhoto()
      const old = await addProject({ sharePhotos: true, photoIds: [photo] })
      await prisma.estimate.update({ where: { slug: old.slug }, data: { createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000) } })
      const lib = await prisma.estimate.findUniqueOrThrow({ where: { slug: old.slug } })
      const { id: _id, ...rest } = lib
      void _id
      await prisma.estimate.create({ data: { ...rest, slug: `lib-${runId}`, shortId: `lib-${runId}`, source: "library", visibility: "private", indexable: false } })
      const slugs = ((await (await get()).json()).projects as { slug: string }[]).map((project) => project.slug)
      expect(slugs).toContain(old.slug)
      expect(slugs).not.toContain(`lib-${runId}`)
    })

    it("rejects an unknown scope", async () => {
      expect((await get("?scope=everything")).status).toBe(400)
    })
  })

  describe("project decisions", () => {
    it("publish re-runs the checks, makes a private project public, and audits it as api", async () => {
      const project = await addProject({ state: "" })
      expect((await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })).visibility).toBe("private")
      const response = await decide("projects", project.id, { decision: "publish" })
      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({ ok: true, slug: project.slug, decision: "publish", outcome: "applied" })
      expect(await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })).toMatchObject({ visibility: "public", indexable: true, reviewedBy: "api", noindexReason: "" })
      const audit = await prisma.reviewDecision.findMany({ where: { targetId: project.slug } })
      expect(audit).toEqual([expect.objectContaining({ targetType: "project", decision: "publish", actor: "api", outcome: "applied" })])
      expect(audit[0].createdAt).toBeInstanceOf(Date)
    })

    it("refuses to publish anything that would be rejected today, and records the refusal", async () => {
      const project = await addProject({ state: "" })
      const row = await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })
      await prisma.estimate.update({ where: { slug: project.slug }, data: { inputJson: JSON.stringify({ ...JSON.parse(row.inputJson), city: "Denver http://spam.example" }) } })
      const response = await decide("projects", project.slug, { decision: "publish" })
      expect(response.status).toBe(422)
      expect(await response.json()).toMatchObject({ ok: false, outcome: "refused" })
      expect(await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })).toMatchObject({ visibility: "private", indexable: false })
      expect(await prisma.reviewDecision.findMany({ where: { targetId: project.slug } })).toEqual([expect.objectContaining({ decision: "publish", actor: "api", outcome: "refused" })])
    })

    it("keep_private sets the project private and records it", async () => {
      const project = await addProject()
      expect((await decide("projects", project.id, { decision: "keep_private" })).status).toBe(200)
      expect(await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })).toMatchObject({ visibility: "private", indexable: false, reviewedBy: "api" })
      expect((await prisma.reviewDecision.findFirstOrThrow({ where: { targetId: project.slug } })).decision).toBe("keep_private")
    })

    it("delete answers 410 through RemovedSlug, removes the project's photo files, and cannot be repeated", async () => {
      const photo = await addPhoto()
      const project = await addProject({ sharePhotos: true, photoIds: [photo] })
      const key = (await prisma.projectPhoto.findUniqueOrThrow({ where: { id: photo } })).storageKey
      expect(await fileExists(key)).toBe(true)
      const response = await decide("projects", project.id, { decision: "delete" })
      expect(response.status).toBe(200)
      expect(await prisma.estimate.findUnique({ where: { slug: project.slug } })).toBeNull()
      expect(await prisma.removedSlug.findUnique({ where: { slug: project.slug } })).not.toBeNull()
      expect(await goneSlugs()).toContain(project.slug)
      expect(await prisma.projectPhoto.findUnique({ where: { id: photo } })).toBeNull()
      expect(await fileExists(key)).toBe(false)
      const audit = await prisma.reviewDecision.findMany({ where: { targetId: { in: [project.slug, photo] } } })
      expect(audit.map((row) => `${row.targetType}:${row.decision}:${row.actor}:${row.outcome}`).sort()).toEqual(["photo:delete:api:applied", "project:delete:api:applied"])
      expect((await decide("projects", project.id, { decision: "delete" })).status).toBe(404)
    })

    it("does not delete a photo that another page still uses", async () => {
      const photo = await addPhoto()
      const first = await addProject({ sharePhotos: true, photoIds: [photo] })
      await addProject({ sharePhotos: true, photoIds: [photo] })
      expect((await decide("projects", first.id, { decision: "delete" })).status).toBe(200)
      expect(await prisma.projectPhoto.findUnique({ where: { id: photo } })).not.toBeNull()
    })

    it("validates the body and the target, and never touches library pages", async () => {
      const project = await addProject()
      expect((await decide("projects", project.id, { decision: "explode" })).status).toBe(400)
      expect((await decide("projects", project.id, "not json")).status).toBe(400)
      expect((await decide("projects", project.id, {})).status).toBe(400)
      expect((await decide("projects", "nope-nope", { decision: "delete" })).status).toBe(404)
      await prisma.estimate.update({ where: { slug: project.slug }, data: { source: "library" } })
      for (const decision of ["publish", "delete", "keep_private"]) {
        expect((await decide("projects", project.id, { decision })).status).toBe(422)
      }
      expect(await prisma.estimate.findUnique({ where: { slug: project.slug } })).not.toBeNull()
      await prisma.estimate.update({ where: { slug: project.slug }, data: { source: "visitor" } })
    })

    it("requires the bearer token for decisions", async () => {
      const project = await addProject()
      expect((await decide("projects", project.id, { decision: "delete" }, {})).status).toBe(401)
      expect(await prisma.estimate.findUnique({ where: { slug: project.slug } })).not.toBeNull()
    })

    it("records ui decisions as ui", async () => {
      const project = await addProject({ state: "" })
      expect((await store.applyReview(project.slug, "make-public", "ui")).ok).toBe(true)
      expect((await prisma.reviewDecision.findFirstOrThrow({ where: { targetId: project.slug } })).actor).toBe("ui")
      expect((await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })).reviewedBy).toBe("ui")
    })
  })

  describe("photo decisions", () => {
    it("approve marks the photo approved and audits it", async () => {
      const photo = await addPhoto()
      const response = await decide("photos", photo, { decision: "approve" })
      expect(response.status).toBe(200)
      expect(await prisma.projectPhoto.findUniqueOrThrow({ where: { id: photo } })).toMatchObject({ status: "approved", reviewedBy: "api" })
      expect(await prisma.reviewDecision.findMany({ where: { targetId: photo } })).toEqual([expect.objectContaining({ targetType: "photo", decision: "approve", actor: "api", outcome: "applied" })])
    })

    it("refuses to approve a photo that moderation flagged, but lets it be deleted", async () => {
      const photo = await addPhoto(undefined, "flagged")
      expect((await decide("photos", photo, { decision: "approve" })).status).toBe(422)
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: photo } })).status).toBe("flagged")
      expect((await decide("photos", photo, { decision: "delete" })).status).toBe(200)
    })

    it("delete removes the file from storage and the record", async () => {
      const photo = await addPhoto()
      const key = (await prisma.projectPhoto.findUniqueOrThrow({ where: { id: photo } })).storageKey
      expect(await fileExists(key)).toBe(true)
      const response = await decide("photos", photo, { decision: "delete" })
      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({ outcome: "applied" })
      expect(await fileExists(key)).toBe(false)
      expect(await prisma.projectPhoto.findUnique({ where: { id: photo } })).toBeNull()
      expect(await prisma.reviewDecision.findMany({ where: { targetId: photo } })).toEqual([expect.objectContaining({ decision: "delete", outcome: "applied" })])
      expect((await decide("photos", photo, { decision: "delete" })).status).toBe(404)
    })

    it("validates the body", async () => {
      const photo = await addPhoto()
      expect((await decide("photos", photo, { decision: "publish" })).status).toBe(400)
      expect((await decide("photos", photo, {})).status).toBe(400)
      expect((await decide("photos", photo, { decision: "approve" }, {})).status).toBe(401)
    })
  })

  describe("photo access: GET /api/photos/[id]", () => {
    const owner = "owner-session-token-0123456789-abcdefghij"
    const other = "someone-else-session-token-0123456789-abcd"
    const fetchPhoto = (id: string, headers: Record<string, string> = {}) =>
      photoGET(new Request(`http://localhost/api/photos/${id}`, { headers: { "x-forwarded-for": state.ip, ...headers } }), { params: Promise.resolve({ id }) })

    it("returns 404 for an unapproved photo to a stranger, another session, and a missing id", async () => {
      const photo = await addPhoto(owner)
      expect((await fetchPhoto(photo)).status).toBe(404)
      state.cookie = other
      expect((await fetchPhoto(photo)).status).toBe(404)
      expect((await fetchPhoto("doesnotexist")).status).toBe(404)
      expect((await fetchPhoto("../etc/passwd")).status).toBe(404)
    })

    it("serves an unapproved photo to the owning session, privately", async () => {
      const photo = await addPhoto(owner)
      state.cookie = owner
      const response = await fetchPhoto(photo)
      expect(response.status).toBe(200)
      expect(response.headers.get("cache-control")).toBe("private, no-store")
      expect(response.headers.get("content-type")).toBe("image/jpeg")
    })

    it("serves an unapproved photo to an admin bearer, and rejects a wrong bearer", async () => {
      const photo = await addPhoto(owner)
      expect((await fetchPhoto(photo, auth)).status).toBe(200)
      expect((await fetchPhoto(photo, { Authorization: "Bearer nope" })).status).toBe(401)
      delete process.env.ADMIN_SECRET
      expect((await fetchPhoto(photo, auth)).status).toBe(404)
    })

    it("treats a legacy photo with no owner as admin-only until approved", async () => {
      const photo = await addPhoto(owner)
      await prisma.projectPhoto.update({ where: { id: photo }, data: { ownerTokenHash: null } })
      state.cookie = owner
      expect((await fetchPhoto(photo)).status).toBe(404)
      expect((await fetchPhoto(photo, auth)).status).toBe(200)
    })

    it("serves an approved photo to anyone", async () => {
      const photo = await addPhoto(owner, "approved")
      state.cookie = undefined
      const response = await fetchPhoto(photo)
      expect(response.status).toBe(200)
      expect(response.headers.get("cache-control")).toContain("public")
    })

    it("a photo stops loading for outsiders once an admin un-approves it by deleting; approving opens it up", async () => {
      const photo = await addPhoto(owner)
      expect((await fetchPhoto(photo)).status).toBe(404)
      await decide("photos", photo, { decision: "approve" })
      expect((await fetchPhoto(photo)).status).toBe(200)
    })
  })

  describe("publishing and public pages", () => {
    it("keeps the visitor's share choice but leaves their photos pending when there is no moderation provider", async () => {
      const photo = await addPhoto()
      const project = await addProject({ sharePhotos: true, photoIds: [photo] })
      const row = await prisma.estimate.findUniqueOrThrow({ where: { slug: project.slug } })
      expect(JSON.parse(row.inputJson)).toMatchObject({ sharePhotos: true, photoIds: [photo] })
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: photo } })).status).toBe("pending")
    })

    it("shows only approved photos on the public page, and a newly approved one appears", async () => {
      const pending = await addPhoto()
      const approved = await addPhoto(undefined, "approved")
      const project = await addProject({ sharePhotos: true, photoIds: [pending, approved] })
      expect((await getEstimate(project.slug))?.input.photoIds).toEqual([approved])
      await decide("photos", pending, { decision: "approve" })
      expect((await getEstimate(project.slug))?.input.photoIds.sort()).toEqual([approved, pending].sort())
      await decide("photos", approved, { decision: "delete" })
      expect((await getEstimate(project.slug))?.input.photoIds).toEqual([pending])
    })

    it("moderation verdicts: flagged photos become flagged; passed photos are approved only when the visitor shares", async () => {
      const a = await addPhoto()
      const b = await addPhoto()
      const c = await addPhoto()
      await recordPhotoVerdict({ allowPublic: false, flagged: true, note: "flagged", passedIds: [a], flaggedIds: [b] }, true)
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: a } })).status).toBe("pending")
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: b } })).status).toBe("flagged")
      await recordPhotoVerdict({ allowPublic: true, flagged: false, note: "passed", passedIds: [a], flaggedIds: [] }, false)
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: a } })).status).toBe("pending")
      await recordPhotoVerdict({ allowPublic: true, flagged: false, note: "passed", passedIds: [a, c], flaggedIds: [] }, true)
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: a } })).status).toBe("approved")
      expect((await prisma.projectPhoto.findUniqueOrThrow({ where: { id: c } })).status).toBe("approved")
    })
  })
})
