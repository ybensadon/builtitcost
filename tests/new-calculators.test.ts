import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { getMaterial } from "@/data/prices"
import { projectList } from "@/data/projects"
import { guideList, projectResources } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"
import { CONCRETE_TOOL_SLUGS, getTool, toolList } from "@/data/resources/tools"
import {
  ASPHALT_WASTE,
  boardFeet,
  HOUSEWRAP,
  inchesFraction,
  IRC_STAIR,
  LUMBER_SIZES,
  mulchYards,
  ROOF_ACCESSORIES,
  runTool,
  SIDING_WASTE,
  stairLayout,
} from "@/lib/calculators"
import { diyRecipe } from "@/lib/diy-recipes"
import { pitchFactor, roofSection } from "@/lib/geometry"
import { asphaltTons, cubicYards, sidingOpeningAllowance, sidingTakeoff } from "@/lib/job-metrics"
import type { EstimateInput, Measured } from "@/lib/types"

const ROOT = path.resolve(__dirname, "..")
const NEW_SLUGS = ["lumber-calculator", "roofing-calculator", "stair-calculator", "asphalt-calculator", "siding-calculator"]

function row(result: ReturnType<typeof runTool>, label: string): string | undefined {
  return (result.rows.find((item) => item.label === label) ?? result.rows.find((item) => item.label.startsWith(label)))?.value
}

describe("lumber and board foot calculator", () => {
  it("uses nominal size in board measure", () => {
    expect(boardFeet(2, 4, 8)).toBeCloseTo(5.3333, 4)
    expect(boardFeet(1, 12, 1)).toBe(1)
    const result = runTool("lumber", { size: "2x4", thickness: 2, width: 4, length: 8, count: 10, waste: 10 })
    expect(row(result, "Board feet")).toBe("53.33 bd ft")
    expect(row(result, "Board feet with waste")).toBe("58.67 bd ft")
    expect(row(result, "Pieces to buy")).toBe("11")
    expect(row(result, "Linear feet")).toBe("80 lin ft")
    expect(row(result, "Dressed (actual) size")).toBe("1.50 × 3.50 in")
  })

  it("rounds pieces up and takes a custom nominal size", () => {
    const result = runTool("lumber", { size: "custom", thickness: 3, width: 10, length: 12, count: 7, waste: 10 })
    expect(row(result, "Board feet")).toBe("210 bd ft")
    expect(row(result, "Pieces to buy")).toBe("8")
    expect(row(result, "Dressed (actual) size")).toBe("Check at the yard")
  })

  it("keeps the AWC dressed sizes", () => {
    expect(LUMBER_SIZES["2x8"]).toMatchObject({ dressedThick: 1.5, dressedWide: 7.25 })
    expect(LUMBER_SIZES["2x12"]).toMatchObject({ dressedThick: 1.5, dressedWide: 11.25 })
    expect(LUMBER_SIZES["4x4"]).toMatchObject({ dressedThick: 3.5, dressedWide: 3.5 })
  })
})

describe("roofing calculator", () => {
  const input = { length: 40, width: 28, overhang: 0, pitch: 6, wasteMode: "pitch", waste: 14, bundlesPerSquare: 3 }
  const pack = (net: number, id: string) => {
    const material = getMaterial(id)
    return Math.ceil((net * (1 + material.waste)) / (material.packageCoverage ?? 1) - 1e-9)
  }

  it("matches roofSection() and the estimate's package math", () => {
    const section = roofSection(40, 28, 6)
    const result = runTool("roofing", input)
    expect(section.waste).toBeCloseTo(0.14, 10)
    const coverage = getMaterial("shingle-field").packageCoverage ?? 1
    expect(row(result, "Shingle bundles")).toBe(String(Math.ceil((section.area * (1 + section.waste)) / coverage - 1e-9)))
    expect(row(result, "Underlayment")).toBe(`${pack(section.area, "underlayment-roll")} rolls`)
    expect(row(result, "Ice-and-water shield")).toBe(`${pack(section.iceArea, "ice-water")} rolls`)
    expect(row(result, "Drip edge")).toBe(`${pack(section.dripLf, "drip-edge")} sticks`)
    expect(row(result, "Starter")).toBe(`${pack(section.eaveLf, "starter-strip")} bundles`)
    expect(row(result, "Ridge cap")).toBe(`${pack(section.ridgeLf, "ridge-cap")} bundles`)
  })

  it("works the 40 × 28 example by hand", () => {
    const result = runTool("roofing", input)
    // 1,120 sq ft × 1.118 = 1,252.2 sq ft; × 1.14 = 14.28 squares; × 3 = 42.8 → 43 bundles.
    expect(row(result, "Pitch factor")).toBe("1.118")
    expect(row(result, "Roof area")).toBe("1,252.2 sq ft")
    expect(row(result, "Order squares")).toBe("14.28")
    expect(row(result, "Shingle bundles")).toBe("43")
    expect(row(result, "Roofing nails")).toBe("1 box")
  })

  it("lets the user override waste and bundles per square", () => {
    const result = runTool("roofing", { ...input, wasteMode: "custom", waste: 10, bundlesPerSquare: 4 })
    expect(result.rows.some((item) => item.label === "Order squares (10% waste)")).toBe(true)
    expect(row(result, "Shingle bundles")).toBe(String(Math.ceil(((1120 * pitchFactor(6) * 1.1) / 100) * 4 - 1e-9)))
  })

  it("adds the overhang to both footprint dimensions", () => {
    expect(row(runTool("roofing", { ...input, overhang: 12 }), "Footprint")).toBe("1,260 sq ft")
  })

  it("keeps accessory constants in step with the price file", () => {
    for (const item of Object.values(ROOF_ACCESSORIES)) {
      const material = getMaterial(item.materialId)
      expect(material.waste).toBe(item.waste)
      expect(material.packageCoverage).toBe(item.coverage)
    }
    expect(getMaterial(HOUSEWRAP.materialId)).toMatchObject({ waste: HOUSEWRAP.waste, packageCoverage: HOUSEWRAP.coverage })
    expect(getMaterial("siding-vinyl").waste).toBe(SIDING_WASTE)
    expect(getMaterial("siding-fiber").waste).toBe(SIDING_WASTE)
    expect(getMaterial("asphalt").waste).toBe(ASPHALT_WASTE)
    expect(getTool("asphalt-calculator")?.defaults.waste).toBe(ASPHALT_WASTE * 100)
    expect(getTool("siding-calculator")?.defaults.waste).toBe(SIDING_WASTE * 100)
  })
})

describe("stair calculator", () => {
  it("makes equal risers no taller than the target", () => {
    const layout = stairLayout(40, 7.75, 10)
    expect(layout.risers).toBe(6)
    expect(layout.riserIn).toBeCloseTo(6.6667, 4)
    expect(layout.treads).toBe(5)
    expect(layout.runIn).toBe(50)
    expect(layout.stringerIn).toBeCloseTo(Math.hypot(40, 50), 6)
    const interior = stairLayout(105, 7.75, 10)
    expect(interior.risers).toBe(14)
    expect(interior.riserIn).toBe(7.5)
    expect(stairLayout(31, 7.75, 10).risers).toBe(4)
  })

  it("formats sixteenths and flags IRC R311.7 limits", () => {
    expect(inchesFraction(7.5)).toBe("7 1/2")
    expect(inchesFraction(6.6667)).toBe("6 11/16")
    expect(IRC_STAIR).toMatchObject({ maxRiserIn: 7.75, minTreadIn: 10, minWidthIn: 36, minHeadroomIn: 80 })
    const ok = runTool("stairs", { rise: 40, riser: 7.75, tread: 10, width: 36, headroom: 0, stringers: 3 })
    expect(row(ok, "IRC R311.7 flags")).toBe("None")
    expect(row(ok, "Stringer length")).toBe("5.34 ft")
    const bad = runTool("stairs", { rise: 160, riser: 8.25, tread: 9, width: 30, headroom: 76, stringers: 3 })
    expect(row(bad, "IRC R311.7 flags")).toBe("5")
    expect(bad.steps.join(" ")).toContain("R311.7")
  })
})

describe("asphalt calculator", () => {
  it("reuses asphaltTons() at 145 lb per cubic foot", () => {
    const result = runTool("asphalt", { length: 50, width: 12, thickness: 2, density: 145, waste: 8, base: 6 })
    expect(asphaltTons(600, 2)).toBeCloseTo(7.25, 10)
    expect(row(result, "Asphalt")).toBe("7.25 tons")
    expect(row(result, "Order (8% waste)")).toBe("7.83 tons")
    expect(row(result, "Gravel base")).toBe("11.11 yd³")
    expect(cubicYards(600, 6)).toBeCloseTo(11.111, 3)
  })

  it("matches the driveway estimate and honors a plant's density", () => {
    const input = { projectType: "driveway", lengthFt: 50, widthFt: 12, variant: "asphalt" } as unknown as EstimateInput
    const measured = { floorArea: 600, primary: { perimeter: 124, length: 50, width: 12 } } as unknown as Measured
    const lines = diyRecipe(input, measured)
    expect(lines.find((line) => line.id === "asphalt")?.net).toBeCloseTo(asphaltTons(600, 2), 10)
    expect(lines.find((line) => line.id === "base")?.net).toBeCloseTo(cubicYards(600, 6), 10)
    const heavy = runTool("asphalt", { length: 50, width: 12, thickness: 3, density: 150, waste: 0, base: 0 })
    expect(row(heavy, "Asphalt")).toBe("11.25 tons")
    expect(heavy.rows.some((item) => item.label === "Gravel base")).toBe(false)
  })
})

describe("siding calculator", () => {
  it("reuses the siding estimate takeoff", () => {
    expect(sidingOpeningAllowance(136)).toBe(141)
    const take = sidingTakeoff(136, 9, 141)
    expect(take).toMatchObject({ gross: 1224, net: 1083, wrap: 1224, starter: 136, nails: 3 })
    expect(take.trim).toBeCloseTo(183, 10)
    const result = runTool("siding", { length: 40, width: 28, height: 9, openings: 141, waste: 10 })
    expect(row(result, "Gross wall")).toBe("1,224 sq ft")
    expect(row(result, "Net wall")).toBe("1,083 sq ft")
    expect(row(result, "Order siding")).toBe("1,191.3 sq ft")
    expect(row(result, "Housewrap")).toBe("1,224 sq ft")
    expect(result.rows.find((item) => item.label === "Housewrap")?.detail).toContain("2 rolls")
    expect(row(result, "Starter")).toBe("136 lin ft")
    expect(row(result, "Trim and J-channel allowance")).toBe("183 lin ft")
    expect(row(result, "Siding nails")).toBe("3 boxes")
  })

  it("matches the estimate's siding lines at the same size", () => {
    const input = { projectType: "siding", lengthFt: 40, widthFt: 28, heightFt: 9, tier: "midrange" } as unknown as EstimateInput
    const measured = { floorArea: 1120, primary: { perimeter: 136, length: 40, width: 28 } } as unknown as Measured
    const lines = diyRecipe(input, measured)
    const take = sidingTakeoff(136, 9, sidingOpeningAllowance(136))
    expect(lines.find((line) => line.id === "siding")?.net).toBe(take.net)
    expect(lines.find((line) => line.id === "wrap")?.net).toBe(take.wrap)
    expect(lines.find((line) => line.id === "trim")?.net).toBe(take.trim)
    expect(lines.find((line) => line.id === "starter")?.net).toBe(take.starter)
    expect(lines.find((line) => line.id === "nails")?.net).toBe(take.nails)
  })

  it("allows zero openings", () => {
    const result = runTool("siding", { length: 40, width: 28, height: 9, openings: 0, waste: 10 })
    expect(result.prompt).toBeUndefined()
    expect(row(result, "Net wall")).toBe("1,224 sq ft")
  })
})

describe("new tool pages, names, and the /tools index", () => {
  it("registers all five tools with sources, guides, and links that exist", () => {
    const costPages = new Set(projectList.map((project) => `/${project.guideSlug}`))
    for (const slug of NEW_SLUGS) {
      const tool = getTool(slug)
      expect(tool, slug).toBeTruthy()
      if (!tool) continue
      expect(runTool(tool.kind, tool.defaults).rows.length).toBeGreaterThan(0)
      expect(tool.sources.length).toBeGreaterThan(0)
      for (const id of tool.sources) expect(sourceById(id).url).toMatch(/^https:\/\//)
      for (const guide of tool.guideSlugs) expect(guideList.some((item) => item.slug === guide)).toBe(true)
      expect(tool.links?.some((link) => costPages.has(link.href)), slug).toBe(true)
      for (const link of tool.links ?? []) {
        const ok =
          costPages.has(link.href) ||
          (link.href.startsWith("/tools/") && getTool(link.href.slice(7)) != null) ||
          /^\/estimates\?type=[a-z]+$/.test(link.href)
        expect(ok, link.href).toBe(true)
        if (link.href.startsWith("/tools/")) expect(link.label).toBe(getTool(link.href.slice(7))?.name)
      }
      expect(`${tool.title} · BuildItCost`.length).toBeLessThanOrEqual(60)
      expect(tool.updated).toBe("December 6, 2026")
    }
    expect(getTool("lumber-calculator")?.title).toBe("Lumber and board foot calculator")
    expect(getTool("roofing-calculator")?.title).toBe("Roofing calculator: squares and shingles")
    expect(getTool("stair-calculator")?.title).toBe("Stair calculator: risers and stringers")
    expect(getTool("asphalt-calculator")?.title).toBe("Asphalt calculator for driveways")
    expect(getTool("siding-calculator")?.title).toBe("Siding calculator")
    expect(getTool("concrete-slab")?.title).toBe("Concrete slab calculator")
  })

  it("leads every title and card name with its search phrase and keeps slugs", () => {
    const expected: Record<string, [string, string]> = {
      "gravel-calculator": ["Gravel calculator", "Gravel calculator: crushed stone in tons and yards"],
      "mulch-calculator": ["Mulch calculator", "Mulch calculator"],
      "paint-calculator": ["Paint calculator", "Paint calculator"],
      "concrete-slab": ["Concrete slab calculator", "Concrete slab calculator"],
      "cubic-yard-converter": ["Cubic yard calculator", "Cubic yard calculator"],
      "tile-flooring-calculator": ["Tile calculator", "Tile calculator"],
      "drywall-calculator": ["Drywall calculator", "Drywall calculator"],
      "fence-calculator": ["Fence calculator", "Fence calculator"],
      "paver-calculator": ["Paver calculator", "Paver calculator with sand"],
      "deck-board-calculator": ["Deck board calculator", "Deck board calculator"],
      "soil-calculator": ["Soil calculator", "Soil calculator: topsoil and garden soil"],
    }
    for (const [slug, [name, title]] of Object.entries(expected)) {
      const tool = getTool(slug)
      expect(tool?.name, slug).toBe(name)
      expect(tool?.title, slug).toBe(title)
      expect(tool?.description.length, slug).toBeLessThanOrEqual(155)
      expect(tool?.description.toLowerCase(), slug).toContain(title.split(":")[0].replace(" with sand", "").toLowerCase())
    }
    expect(getTool("mulch-calculator")?.title.toLowerCase()).not.toContain("topsoil")
    expect(getTool("mulch-calculator")?.description.toLowerCase()).not.toContain("topsoil")
  })

  it("works the roof pitch, shingle, and stair stringer phrases into H2s and FAQs", () => {
    const roof = getTool("roofing-calculator")
    const stair = getTool("stair-calculator")
    const headings = (slug: string) => (getTool(slug)?.sections ?? []).map((section) => section.heading.toLowerCase())
    expect(headings("roofing-calculator").some((h) => h.includes("roof pitch calculator"))).toBe(true)
    expect(headings("roofing-calculator").some((h) => h.includes("shingle calculator"))).toBe(true)
    expect(headings("stair-calculator").some((h) => h.includes("stair stringer calculator"))).toBe(true)
    expect(roof?.faq.map((item) => item.question.toLowerCase()).join(" ")).toContain("roof pitch calculator")
    expect(roof?.faq.map((item) => item.question.toLowerCase()).join(" ")).toContain("shingle calculator")
    expect(stair?.faq.map((item) => item.question.toLowerCase()).join(" ")).toContain("stair stringer calculator")
    expect(getTool("lumber-calculator")?.description.toLowerCase()).toContain("lumber and board foot calculator")
  })

  it("names every tool card with its full search phrase", () => {
    for (const tool of toolList) expect(tool.name, tool.slug).toMatch(/ (calculator|converter)$/)
    expect(getTool("gravel-calculator")?.name).toBe("Gravel calculator")
    expect(getTool("mulch-calculator")?.name).toBe("Mulch calculator")
    expect(getTool("paint-calculator")?.name).toBe("Paint calculator")
    expect(getTool("lumber-calculator")?.name).toBe("Lumber and board foot calculator")
    expect(getTool("roofing-calculator")?.name).toBe("Roofing calculator")
    expect(getTool("stair-calculator")?.name).toBe("Stair calculator")
    expect(getTool("asphalt-calculator")?.name).toBe("Asphalt calculator")
    expect(getTool("siding-calculator")?.name).toBe("Siding calculator")
  })

  it("links the new tools from project pages and guides", () => {
    expect(projectResources.roofing.tools).toContain("roofing-calculator")
    expect(projectResources.siding.tools).toContain("siding-calculator")
    expect(projectResources.driveway.tools).toContain("asphalt-calculator")
    expect(projectResources.deck.tools).toEqual(expect.arrayContaining(["stair-calculator", "lumber-calculator"]))
    expect(guideList.find((item) => item.slug === "concrete-vs-asphalt-driveway")?.toolSlugs).toContain("asphalt-calculator")
  })

  it("leads the index with the four concrete tools and uses the approved copy", () => {
    expect(CONCRETE_TOOL_SLUGS).toEqual(["concrete-slab", "concrete-footing", "concrete-column", "concrete-post-holes"])
    for (const slug of CONCRETE_TOOL_SLUGS) expect(getTool(slug)).toBeTruthy()
    const tools = fs.readFileSync(path.join(ROOT, "app/tools/page.tsx"), "utf8")
    const home = fs.readFileSync(path.join(ROOT, "app/page.tsx"), "utf8")
    const toolsDescription =
      "Concrete calculator, gravel calculator, mulch calculator, paint calculator and more, with waste counted and sources cited. Planning numbers, not quotes."
    const homeDescription =
      "Concrete calculator, gravel calculator and paint calculator, plus material lists with waste counted and planning prices from cited public sources."
    expect(tools).toContain('const title = "Concrete calculator and project tools"')
    expect(tools).toContain(toolsDescription)
    expect(home).toContain('const headline = "Concrete calculator and material lists"')
    expect(home).toContain(homeDescription)
    expect(toolsDescription.length).toBe(152)
    expect(homeDescription.length).toBe(146)
    expect("Concrete calculator and material lists · BuildItCost".length).toBeLessThanOrEqual(60)
    expect("Concrete calculator and project tools · BuildItCost".length).toBeLessThanOrEqual(60)
    expect(`${tools} ${home}`.toLowerCase()).not.toContain("free calculator")
    for (const phrase of ["concrete calculator", "gravel calculator", "mulch calculator", "soil calculator", "lumber calculator", "paint calculator", "roofing calculator", "stair calculator"]) {
      expect(tools.toLowerCase(), phrase).toContain(phrase)
    }
    expect(toolList.length).toBe(20)
  })
})

describe("soil calculator", () => {
  const input = { bed: "raised", length: 8, width: 4, depthPreset: "12", depth: 12, bagCuFt: "0", waste: 10 }

  it("reuses the mulch yard math", () => {
    expect(mulchYards(32, 12)).toBeCloseTo(32 / 27, 10)
    const soil = runTool("soil", { ...input, waste: 0 })
    const mulch = runTool("mulch", { length: 8, width: 4, depth: 12, bagCuFt: 0 })
    expect(row(soil, "Soil volume")).toBe(row(mulch, "Bulk mulch or topsoil"))
    expect(row(soil, "Soil volume")).toBe("1.19 yd³")
  })

  it("works a 4 × 8 ft bed 12 in deep, with extra and bags rounded up", () => {
    const result = runTool("soil", input)
    expect(row(result, "Bed area")).toBe("32 sq ft")
    expect(row(result, "Order volume (10% extra)")).toBe("1.30 yd³")
    expect(result.rows.some((item) => item.label === "Bags")).toBe(false)
    const bags = runTool("soil", { ...input, bagCuFt: "1.5" })
    expect(row(bags, "Bags")).toBe("24")
    expect(row(runTool("soil", { ...input, bagCuFt: "2", waste: 0 }), "Bags")).toBe("16")
    expect(row(runTool("soil", { ...input, bagCuFt: "1.25", waste: 0 }), "Bags")).toBe("26")
    expect(row(result, "Topsoil weight, about")).toBe("1.12 tons")
  })

  it("takes depth presets or a custom depth, and a garden bed skips the wall height", () => {
    expect(row(runTool("soil", { ...input, depthPreset: "6", waste: 0 }), "Soil volume")).toBe("0.59 yd³")
    expect(row(runTool("soil", { ...input, depthPreset: "custom", depth: 3, waste: 0 }), "Soil volume")).toBe("0.30 yd³")
    expect(row(runTool("soil", input), "Bed wall height")).toBe("13–14 in")
    expect(row(runTool("soil", { ...input, bed: "garden" }), "Bed wall height")).toBeUndefined()
  })

  it("is registered, cross-linked with the mulch calculator, and in the sitemap data", () => {
    const soil = getTool("soil-calculator")
    expect(soil?.updated).toBe("December 6, 2026")
    expect(soil?.links?.some((link) => link.href === "/tools/mulch-calculator" && link.label === "Mulch calculator")).toBe(true)
    expect(getTool("mulch-calculator")?.links?.some((link) => link.href === "/tools/soil-calculator" && link.label === "Soil calculator")).toBe(true)
    expect(guideList.find((item) => item.slug === "mulch-and-topsoil-coverage")?.toolSlugs).toContain("soil-calculator")
    for (const id of soil?.sources ?? []) expect(sourceById(id).url).toMatch(/^https:\/\//)
    const sitemap = fs.readFileSync(path.join(ROOT, "app/sitemap.ts"), "utf8")
    expect(sitemap).toContain("tool.updated ?? TOOLS_UPDATED")
    expect(runTool("soil", { ...input, length: 0 }).prompt).toBeTruthy()
  })
})
