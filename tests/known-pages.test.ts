import fs from "fs"
import path from "path"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { clearKnownPageCaches, estimateExists, locationExists } from "@/lib/known-pages"

const db = vi.hoisted(() => ({
  findMany: vi.fn(),
  findUnique: vi.fn(),
  findFirst: vi.fn(),
}))

vi.mock("@/lib/db", () => ({
  prisma: {
    estimate: {
      findMany: db.findMany,
      findUnique: db.findUnique,
      findFirst: db.findFirst,
    },
  },
}))

const ROOT = process.cwd()

beforeEach(() => {
  clearKnownPageCaches()
  db.findMany.mockReset()
  db.findUnique.mockReset()
  db.findFirst.mockReset()
  db.findMany.mockImplementation(async (args: { select?: { locationSlug?: boolean } }) => {
    if (args?.select?.locationSlug) return [{ locationSlug: "austin-tx" }]
    return [{ slug: "kitchen-austin" }]
  })
})

describe("in-process slug checks", () => {
  it("does not call this server over HTTP", () => {
    const proxy = fs.readFileSync(path.join(ROOT, "proxy.ts"), "utf8")
    const known = fs.readFileSync(path.join(ROOT, "lib/known-pages.ts"), "utf8")
    expect(proxy).not.toContain("slug-exists")
    expect(known).not.toContain("slug-exists")
    expect(known).not.toContain("fetch(")
    expect(fs.existsSync(path.join(ROOT, "app/api/slug-exists/route.ts"))).toBe(false)
    expect(proxy).toContain("no-store")
  })

  it("answers a known estimate from the snapshot without a per-slug query", async () => {
    await expect(estimateExists("kitchen-austin")).resolves.toBe(true)
    await expect(estimateExists("kitchen-austin")).resolves.toBe(true)
    expect(db.findMany).toHaveBeenCalledTimes(1)
    expect(db.findUnique).not.toHaveBeenCalled()
  })

  it("404s an unknown estimate on the first check and remembers the miss", async () => {
    db.findUnique.mockResolvedValue(null)
    await expect(estimateExists("missing-slug")).resolves.toBe(false)
    expect(db.findUnique).toHaveBeenCalledTimes(1)
    db.findUnique.mockClear()
    await expect(estimateExists("missing-slug")).resolves.toBe(false)
    expect(db.findUnique).not.toHaveBeenCalled()
  })

  it("confirms a slug published after the snapshot", async () => {
    db.findUnique.mockResolvedValue({ unpublishedAt: null })
    await expect(estimateExists("brand-new")).resolves.toBe(true)
    db.findUnique.mockClear()
    await expect(estimateExists("brand-new")).resolves.toBe(true)
    expect(db.findUnique).not.toHaveBeenCalled()
  })

  it("passes through when the database cannot be read", async () => {
    db.findMany.mockRejectedValue(new Error("ECONNREFUSED"))
    await expect(estimateExists("kitchen-austin")).resolves.toBeNull()
    expect(db.findUnique).not.toHaveBeenCalled()
  })

  it("does not wait to revalidate a slug already in the snapshot", async () => {
    const start = 1_700_000_000_000
    const now = vi.spyOn(Date, "now").mockReturnValue(start)
    let release: (rows: { slug: string }[]) => void = () => {}
    const hung = new Promise<{ slug: string }[]>((resolve) => {
      release = resolve
    })
    try {
      await estimateExists("kitchen-austin")
      db.findMany.mockReturnValueOnce(hung)
      now.mockReturnValue(start + 61_000)
      await expect(estimateExists("kitchen-austin")).resolves.toBe(true)
      expect(db.findUnique).not.toHaveBeenCalled()
    } finally {
      release([{ slug: "kitchen-austin" }])
      await hung
      now.mockRestore()
    }
  })

  it("answers a known location from the snapshot without a per-slug query", async () => {
    await expect(locationExists("austin-tx")).resolves.toBe(true)
    await expect(locationExists("austin-tx")).resolves.toBe(true)
    expect(db.findFirst).not.toHaveBeenCalled()
    expect(db.findMany).toHaveBeenCalledTimes(1)
  })

  it("404s an unknown location on the first check", async () => {
    db.findFirst.mockResolvedValue(null)
    await expect(locationExists("nowhere-tx")).resolves.toBe(false)
    expect(db.findFirst).toHaveBeenCalledTimes(1)
  })
})
