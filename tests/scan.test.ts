import fs from "fs"
import path from "path"
import { describe, expect, it } from "vitest"
import { computeEstimate, createInput } from "@/lib/estimate"
import { buildNarrative } from "@/lib/content"
import { recommend, scanRows, toCsv, type ScanRow } from "@/scripts/flag-test-estimates"

function row(slug: string, overrides: Record<string, unknown>, created: string): ScanRow {
  const input = createInput("kitchen", {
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
  const estimate = computeEstimate(input)
  return {
    slug,
    shortId: slug.slice(0, 5),
    title: slug,
    projectType: input.projectType,
    tier: input.tier,
    city: input.city,
    state: input.state,
    locationSlug: `${input.city}-${input.state}`.toLowerCase(),
    floorArea: estimate.floorArea,
    materialTotal: estimate.materialTotal,
    multiplier: estimate.multiplier,
    indexable: true,
    noindexReason: "",
    narrative: buildNarrative(input, estimate, "xxxxx"),
    inputJson: JSON.stringify(input),
    linesJson: JSON.stringify(estimate.lines),
    createdAt: new Date(created),
    source: "visitor",
  }
}

describe("flag-test-estimates scan", () => {
  const rows = [
    row("good-one", {}, "2026-10-01"),
    row("repeat-of-good", {}, "2026-10-02"),
    row("junk-city", { city: "asdfgh", state: "XX" }, "2026-10-03"),
    row("tiny-room", { lengthFt: 3, widthFt: 5 }, "2026-10-04"),
    row("spam-link", { city: "Denver www.cheap-pills.example" }, "2026-10-05"),
  ]
  const result = scanRows(rows, new Set())
  const bySlug = new Map(result.map((item) => [item.row.slug, item]))

  it("keeps a normal project and flags the earlier copy's repeat", () => {
    expect(bySlug.get("good-one")?.tier).toBe("public")
    expect(bySlug.get("repeat-of-good")?.tier).toBe("rejected")
    expect(bySlug.get("repeat-of-good")?.recommendation).toContain("keep the earliest")
  })

  it("flags junk, thin and link-stuffed projects with a recommendation", () => {
    expect(bySlug.get("junk-city")?.tier).toBe("rejected")
    expect(bySlug.get("tiny-room")?.tier).toBe("private")
    expect(bySlug.get("spam-link")?.tier).toBe("rejected")
    expect(recommend("private", ["small_area"], true)).toContain("make private")
  })

  it("never lists library rows", () => {
    const withLibrary = scanRows([...rows, { ...row("library-row", {}, "2026-09-01") }], new Set(["library-row"]))
    expect(withLibrary.find((item) => item.row.slug === "library-row")).toBeUndefined()
  })

  it("writes a CSV with one line per candidate", () => {
    const csv = toCsv(result.filter((item) => item.tier !== "public"))
    expect(csv.split("\n")[0]).toContain("recommended_action")
    expect(csv.trim().split("\n")).toHaveLength(1 + 4)
  })

  it("only reads: no write calls exist in the script", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "scripts/flag-test-estimates.ts"), "utf8")
    expect(source).not.toMatch(/\.(create|createMany|update|updateMany|upsert|delete|deleteMany)\(/)
    expect(source).not.toMatch(/\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE)\b/)
    expect(source).toContain("SET TRANSACTION READ ONLY")
  })
})
