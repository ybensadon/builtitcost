import fs from "fs"
import path from "path"
import { describe, expect, it } from "vitest"
import { getTool } from "@/data/resources/tools"
import { formatQty, normalizeToolInputs, runTool, TOOL_INPUT_MAX } from "@/lib/calculators"
import { parseQuoteSize } from "@/lib/quote-check"
import { isKnownGuideSlug, isKnownToolSlug } from "@/lib/known-pages"
import { shortHeadline } from "@/lib/size-label"

const ROOT = process.cwd()

describe("shopping list headlines", () => {
  it("uses a deck, not a deck board, and plural cabinet doors", () => {
    expect(
      shortHeadline({
        projectType: "decking",
        lengthFt: 16,
        widthFt: 14,
        heightFt: 0,
        city: "",
        state: "",
      }),
    ).toBe("16×14 ft deck")
    expect(
      shortHeadline({
        projectType: "cabinets",
        lengthFt: 14,
        widthFt: 1,
        heightFt: 0,
        city: "",
        state: "",
      }),
    ).toBe("14 ft cabinet doors")
    expect(
      shortHeadline({
        projectType: "cabinets",
        lengthFt: 12,
        widthFt: 14,
        heightFt: 0,
        city: "Austin",
        state: "TX",
      }),
    ).toBe("12×14 ft cabinet doors in Austin, TX")
  })
})

describe("calculators", () => {
  it("prompts on blank or negative inputs instead of a silent zero", () => {
    expect(runTool("concrete-slab", { length: "", width: 10, thickness: 4, waste: 10 }).prompt).toMatch(/Enter a size/)
    expect(runTool("concrete-slab", { length: 0, width: 10, thickness: 4, waste: 10 }).prompt).toMatch(/Enter a size/)
    expect(runTool("concrete-slab", { length: -5, width: 10, thickness: 4, waste: 10 }).prompt).toMatch(/negative/)
    expect(runTool("concrete-slab", { length: 10, width: 10, thickness: 4, waste: 10 }).prompt).toBeUndefined()
  })

  it("clamps huge inputs and never prints scientific notation", () => {
    const result = runTool("concrete-slab", { length: 999999999, width: 999999999, thickness: 4, waste: 10 })
    expect(result.prompt).toBeUndefined()
    const text = [...result.rows.map((row) => `${row.value} ${row.detail ?? ""}`), ...result.steps].join(" ")
    expect(text).not.toMatch(/e\+\d/i)
    expect(text).not.toMatch(/\d{20}/)
    expect(normalizeToolInputs({ length: 999999999 }).inputs.length).toBe(TOOL_INPUT_MAX)
    expect(formatQty(7.575e30)).not.toMatch(/e\+/i)
  })

  it("gives post-holes the same 10% default waste as the other concrete tools", () => {
    const tool = getTool("concrete-post-holes")
    expect(tool?.defaults.waste).toBe(10)
    const zero = runTool("post-holes", { count: 11, diameter: 8, depth: 24, waste: 0 })
    const ten = runTool("post-holes", { count: 11, diameter: 8, depth: 24, waste: 10 })
    const bags = (result: ReturnType<typeof runTool>) => result.rows.find((row) => row.label === "80 lb bags")?.value
    expect(Number(bags(ten))).toBeGreaterThan(Number(bags(zero)))
  })
})

describe("quote checker size", () => {
  it("rejects a blank or zero size so the form does not fall back to 168 sq ft", () => {
    expect(parseQuoteSize("")).toBeNull()
    expect(parseQuoteSize("0")).toBeNull()
    expect(parseQuoteSize("-3")).toBeNull()
    expect(parseQuoteSize("168")).toBe(168)
  })
})

describe("unknown slugs", () => {
  it("treats only real guide and tool slugs as known", () => {
    expect(isKnownGuideSlug("permit-basics")).toBe(true)
    expect(isKnownGuideSlug("glossary")).toBe(true)
    expect(isKnownGuideSlug("this-guide-does-not-exist-abc123")).toBe(false)
    expect(isKnownToolSlug("concrete-slab")).toBe(true)
    expect(isKnownToolSlug("financing-calculator")).toBe(true)
    expect(isKnownToolSlug("this-tool-does-not-exist-abc123")).toBe(false)
  })

  it("calls notFound in generateMetadata and the page before any Suspense", () => {
    const guides = fs.readFileSync(path.join(ROOT, "app/guides/[slug]/page.tsx"), "utf8")
    const tools = fs.readFileSync(path.join(ROOT, "app/tools/[slug]/page.tsx"), "utf8")
    const estimates = fs.readFileSync(path.join(ROOT, "app/estimates/[slug]/page.tsx"), "utf8")
    const locations = fs.readFileSync(path.join(ROOT, "app/locations/[slug]/page.tsx"), "utf8")
    expect(guides).toMatch(/if \(!guide\) notFound\(\)/)
    expect(tools).toMatch(/if \(!tool\) notFound\(\)/)
    expect(estimates).toMatch(/if \(!estimate \|\| estimate\.unpublishedAt\) notFound\(\)/)
    expect(locations).toMatch(/if \(!location\) notFound\(\)/)
    expect(estimates).not.toContain("Suspense")
    expect(guides).not.toContain("Suspense")
    expect(tools).not.toContain("Suspense")
    expect(locations).not.toContain("Suspense")
  })
})

describe("open graph images", () => {
  it("keeps every section PNG under 300 KB at 1200×630", () => {
    const files = [
      "app/opengraph-image.png",
      "app/guides/opengraph-image.png",
      "app/tools/opengraph-image.png",
      "app/estimates/opengraph-image.png",
      "app/methodology/opengraph-image.png",
    ]
    for (const file of files) {
      const full = path.join(ROOT, file)
      expect(fs.statSync(full).size, file).toBeLessThan(300_000)
    }
  })
})

describe("guides hub copy", () => {
  it("no longer mentions the old Resources section", () => {
    const source = fs.readFileSync(path.join(ROOT, "app/guides/page.tsx"), "utf8")
    expect(source).not.toMatch(/used to live under Resources/)
  })
})
