import { beforeEach, describe, expect, it, vi } from "vitest"

type Row = Record<string, unknown>
const db = vi.hoisted(() => ({
  estimates: [] as Row[],
  rateEvents: [] as { kind: string; ipHash: string; createdAt: Date }[],
  abuse: [] as Row[],
  removed: [] as Row[],
  audit: [] as Row[],
}))

vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }))
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "198.51.100.7" }),
  cookies: async () => ({ get: () => ({ value: "session-token" }), set: () => undefined, delete: () => undefined }),
}))
vi.mock("@/lib/db", () => ({
  prisma: {
    estimate: {
      findMany: async () => [],
      findUnique: async ({ where }: { where: { slug?: string } }) => db.estimates.find((row) => row.slug === where.slug) ?? null,
      create: async ({ data }: { data: Row }) => {
        db.estimates.push(data)
        return data
      },
      update: async ({ where, data }: { where: { slug: string }; data: Row }) => {
        const row = db.estimates.find((item) => item.slug === where.slug)
        if (row) Object.assign(row, data)
        return row
      },
      delete: async ({ where }: { where: { slug: string } }) => {
        db.estimates = db.estimates.filter((row) => row.slug !== where.slug)
      },
    },
    rateEvent: {
      findMany: async ({ where }: { where: { kind: string; ipHash: { in: string[] }; createdAt: { gte: Date } } }) =>
        db.rateEvents.filter((event) => event.kind === where.kind && where.ipHash.in.includes(event.ipHash) && event.createdAt >= where.createdAt.gte),
      createMany: async ({ data }: { data: { kind: string; ipHash: string; createdAt: Date }[] }) => {
        db.rateEvents.push(...data)
      },
      deleteMany: async () => ({ count: 0 }),
    },
    abuseLog: {
      create: async ({ data }: { data: Row }) => {
        db.abuse.push(data)
      },
    },
    reviewDecision: {
      create: async ({ data }: { data: Row }) => {
        db.audit.push(data)
      },
    },
    removedSlug: {
      upsert: async ({ create }: { create: Row }) => {
        db.removed.push(create)
      },
    },
    $transaction: async (operations: Promise<unknown>[]) => Promise.all(operations),
  },
}))

import { publishEstimate } from "@/app/actions"
import { applyReview } from "@/lib/admin-store"
import { createInput } from "@/lib/estimate"

function project(overrides: Record<string, unknown> = {}) {
  return createInput("kitchen", {
    useSketch: false,
    lengthFt: 11,
    widthFt: 13,
    tier: "midrange",
    city: "Denver",
    state: "CO",
    zip: "80202",
    regionId: "mountain",
    includeIsland: true,
    ...overrides,
  })
}

beforeEach(() => {
  db.estimates = []
  db.rateEvents = []
  db.abuse = []
  db.removed = []
  db.audit = []
})

describe("publishEstimate", () => {
  it("saves a good project as public with source visitor", async () => {
    const result = await publishEstimate(project(), { formEngagedMs: 90_000 })
    expect(result.ok).toBe(true)
    expect(db.estimates).toHaveLength(1)
    expect(db.estimates[0]).toMatchObject({ source: "visitor", visibility: "public", indexable: true, formEngagedMs: 90_000 })
    expect(String(db.estimates[0].ipHash)).toMatch(/^[0-9a-f]{40}$/)
    expect(JSON.stringify(db.estimates[0])).not.toContain("198.51.100.7")
  })

  it("saves a thin project as private with machine-readable reasons", async () => {
    const result = await publishEstimate(project({ state: "" }), { formEngagedMs: 90_000 })
    expect(result.ok).toBe(true)
    expect(db.estimates[0]).toMatchObject({ visibility: "private", indexable: false })
    expect(String(db.estimates[0].noindexReason)).toContain("missing_location")
  })

  it("refuses a rejected project, saves nothing, and logs it", async () => {
    const result = await publishEstimate(project({ city: "Denver http://spam.example" }), { formEngagedMs: 90_000 })
    expect(result.ok).toBe(false)
    expect(db.estimates).toHaveLength(0)
    expect(db.abuse).toHaveLength(1)
    if (!result.ok) expect(result.error).not.toMatch(/spam|reject|abuse/i)
  })

  it("answers 429 on the sixth publish from one address in ten minutes and does not save it", async () => {
    for (let index = 0; index < 5; index++) {
      const result = await publishEstimate(project({ lengthFt: 11 + index * 0.25, city: `Denver ${"abcde"[index]}` }), { formEngagedMs: 90_000 })
      expect(result.ok, `publish ${index + 1}`).toBe(true)
    }
    const saved = db.estimates.length
    const sixth = await publishEstimate(project({ lengthFt: 15 }), { formEngagedMs: 90_000 })
    expect(sixth.ok).toBe(false)
    if (!sixth.ok) expect(sixth.status).toBe(429)
    expect(db.estimates).toHaveLength(saved)
  })
})

describe("admin review actions", () => {
  async function publishedSlug(overrides: Record<string, unknown> = {}): Promise<string> {
    const result = await publishEstimate(project(overrides), { formEngagedMs: 90_000 })
    if (!result.ok) throw new Error(result.error)
    return result.slug
  }

  it("unpublishes: private, not indexed, and marked gone", async () => {
    const slug = await publishedSlug()
    const outcome = await applyReview(slug, "unpublish", "ui")
    expect(outcome.ok).toBe(true)
    expect(db.estimates[0]).toMatchObject({ visibility: "private", indexable: false })
    expect(db.estimates[0].unpublishedAt).toBeInstanceOf(Date)
  })

  it("lets an admin publish a private project past a soft reason", async () => {
    const slug = await publishedSlug({ state: "" })
    expect(db.estimates[0].visibility).toBe("private")
    const outcome = await applyReview(slug, "make-public", "ui")
    expect(outcome.ok).toBe(true)
    expect(db.estimates[0]).toMatchObject({ visibility: "public", indexable: true, reviewedBy: "ui" })
  })

  it("never publishes something that would be rejected", async () => {
    const slug = await publishedSlug()
    db.estimates[0].inputJson = JSON.stringify({ ...JSON.parse(String(db.estimates[0].inputJson)), city: "Denver http://spam.example" })
    db.estimates[0].visibility = "private"
    const outcome = await applyReview(slug, "make-public", "ui")
    expect(outcome.ok).toBe(false)
    expect(db.estimates[0].visibility).toBe("private")
  })

  it("deletes by reserving the slug so it answers 410", async () => {
    const slug = await publishedSlug()
    await applyReview(slug, "delete", "api")
    expect(db.estimates).toHaveLength(0)
    expect(db.removed).toEqual([expect.objectContaining({ slug })])
  })

  it("does not remove library pages", async () => {
    db.estimates.push({ slug: "lib", source: "library", visibility: "public" })
    expect((await applyReview("lib", "delete", "api")).ok).toBe(false)
    expect((await applyReview("lib", "unpublish", "api")).ok).toBe(false)
    expect(db.estimates).toHaveLength(1)
  })
})
