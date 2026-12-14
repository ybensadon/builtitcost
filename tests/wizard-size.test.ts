import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { samples } from "@/data/samples"
import { projectList } from "@/data/projects"
import { computeEstimate } from "@/lib/estimate"
import { sampleInput } from "@/lib/library-spec"
import {
  clampDimension,
  displayValue,
  inputFromSearchParams,
  placeById,
  planningPlaces,
  regionLabel,
  sizeBounds,
  sizeModel,
  startHref,
  startInput,
  storedValue,
  typicalSizeRow,
  workspaceHref,
} from "@/lib/planning"

describe("start flow size model", () => {
  it("gives every project a size control the typical middle size fits inside", () => {
    for (const project of projectList) {
      const model = sizeModel(project.type)
      const row = typicalSizeRow(project.type)
      expect(model.heading).toMatch(/\?$/)
      if (model.sinks) {
        expect(project.type).toBe("vanity")
        continue
      }
      expect(model.fields.length).toBeGreaterThan(0)
      for (const field of model.fields) {
        const stored = field.dim === "length" ? row.length : row.width
        const shown = displayValue(field, stored)
        expect(shown, `${project.type} ${field.label}`).toBeGreaterThanOrEqual(field.min)
        expect(shown, `${project.type} ${field.label}`).toBeLessThanOrEqual(field.max)
        // Stepping to the shown value and back keeps the card's size, so the start total equals the card.
        expect(storedValue(field, shown), `${project.type} ${field.label}`).toBe(stored)
        expect(field.step).toBeGreaterThan(0)
        expect(field.min).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it("uses the units the hero quick-start uses: counts, linear feet, and sizes", () => {
    const windows = sizeModel("windows")
    expect(windows.heading).toBe("How many windows?")
    expect(windows.fields).toHaveLength(1)
    expect(windows.fields[0].unit).toBe("windows")
    expect(displayValue(windows.fields[0], typicalSizeRow("windows").length)).toBe(5)

    const gutters = sizeModel("gutters")
    expect(gutters.fields).toHaveLength(1)
    expect(gutters.fields[0].label).toMatch(/both eaves/i)
    expect(displayValue(gutters.fields[0], typicalSizeRow("gutters").length)).toBe(96)
    expect(storedValue(gutters.fields[0], 96)).toBe(48)

    const fence = sizeModel("fence")
    expect(fence.heading).toBe("How long is the fence?")
    expect(fence.fields.map((field) => field.label)).toEqual(["Fence length", "Fence height"])
    expect(fence.fields[0].step).toBe(10)
    expect(fence.fields[1].max).toBeLessThanOrEqual(8)

    expect(sizeModel("retaining").fields.map((field) => field.label)).toEqual(["Wall length", "Wall height"])
    expect(sizeModel("closet").fields[0].label).toBe("Shelf run")
    expect(sizeModel("vanity").sinks).toBe(true)
    expect(sizeModel("vanity").heading).toBe("Single or double vanity?")
    expect(sizeModel("kitchen").fields.map((field) => field.label)).toEqual(["Length", "Width"])
  })

  it("never writes a plural noun after 'How big is the'", () => {
    for (const project of projectList) {
      const { heading } = sizeModel(project.type)
      expect(heading).not.toMatch(/is the (gutters|windows|counters|cabinets|deck boards)\b/i)
    }
    expect(sizeModel("gutters").heading).not.toMatch(/How big/)
  })

  it("keeps kitchen and similar projects out of silly sizes", () => {
    const kitchen = sizeModel("kitchen")
    expect(kitchen.fields[0].min).toBeGreaterThanOrEqual(3)
    expect(kitchen.fields[1].min).toBeGreaterThanOrEqual(3)
    expect(storedValue(kitchen.fields[1], 1)).toBeGreaterThanOrEqual(3)
    expect(storedValue(kitchen.fields[0], 9999)).toBe(kitchen.fields[0].max)
    expect(storedValue(sizeModel("windows").fields[0], 3.6)).toBe(16)
  })

  it("matches the homepage card total at the wizard start for every project, national by default", () => {
    for (const project of projectList) {
      const row = typicalSizeRow(project.type)
      const card = computeEstimate(startInput({ type: project.type }))
      const length = clampDimension(project.type, "length", row.length)
      const width = clampDimension(project.type, "width", row.width)
      const wizard = computeEstimate(startInput({ type: project.type, lengthFt: length, widthFt: width, placeId: "national", tier: "midrange" }))
      expect(wizard.materialTotal, project.type).toBe(card.materialTotal)
    }
    const kitchen = computeEstimate(startInput({ type: "kitchen" }))
    expect(kitchen.materialTotal).toBeCloseTo(20678.21, 2)
  })

  it("keeps every published sample and card size inside the allowed range, so no existing link is clamped", () => {
    for (const sample of samples) {
      const query = Object.fromEntries(new URL(workspaceHref(sampleInput(sample)), "http://localhost").searchParams)
      const back = inputFromSearchParams(query)
      expect(back?.lengthFt, sample.projectType).toBe(sample.lengthFt)
      expect(back?.widthFt, sample.projectType).toBe(sample.widthFt)
    }
    for (const project of projectList) {
      for (const row of project.typical) {
        const query = Object.fromEntries(new URL(workspaceHref(startInput({ type: project.type, lengthFt: row.length, widthFt: row.width })), "http://localhost").searchParams)
        const back = inputFromSearchParams(query)
        expect(back?.lengthFt, `${project.type} ${row.label}`).toBe(row.length)
        expect(back?.widthFt, `${project.type} ${row.label}`).toBe(row.width)
      }
    }
  })

  it("passes a chosen vanity variant through the URL and the estimate input", () => {
    const double = startInput({ type: "vanity", variant: "double" })
    expect(double.variant).toBe("double")
    expect(startHref({ type: "vanity", variant: "double" })).toContain("variant=double")
    expect(startHref({ type: "vanity" })).not.toContain("variant")
  })

  it("keeps the 36 in single vanity distinct from the usual single", () => {
    const pinned = computeEstimate(startInput({ type: "vanity", lengthFt: 5, widthFt: 8, variant: "single-36", tier: "midrange" }))
    const usual = computeEstimate(startInput({ type: "vanity", lengthFt: 8, widthFt: 8, variant: "single", tier: "midrange" }))
    expect(pinned.lines.find((line) => line.id === "vanity")?.unitPrice).toBe(280)
    expect(usual.lines.find((line) => line.id === "vanity")?.unitPrice).toBe(720)
    expect(pinned.materialTotal).toBeLessThan(usual.materialTotal)
    expect(startHref({ type: "vanity", variant: "single-36" })).toContain("variant=single-36")
    const fromLink = inputFromSearchParams({ type: "vanity", length: "5", width: "8", variant: "single-36" })
    expect(fromLink?.variant).toBe("single-36")
    expect(computeEstimate(fromLink!).materialTotal).toBe(pinned.materialTotal)
    // No variant still prices the usual single, which is the homepage card and the middle row.
    expect(startInput({ type: "vanity" }).variant).toBe("single")
  })
})

describe("shared link validation", () => {
  const base = { type: "kitchen", length: "12", width: "14" }

  it("shows the missing-size state for zero, negative, and non-numeric sizes", () => {
    expect(inputFromSearchParams({ ...base, length: "0" })).toBeNull()
    expect(inputFromSearchParams({ ...base, width: "-5" })).toBeNull()
    expect(inputFromSearchParams({ ...base, length: "abc" })).toBeNull()
    expect(inputFromSearchParams({ type: "kitchen" })).toBeNull()
  })

  it("clamps oversized sizes to the project's maximum", () => {
    const input = inputFromSearchParams({ ...base, length: "99999", width: "0.2" })
    const bounds = sizeBounds("kitchen")
    expect(input?.lengthFt).toBe(bounds.length[1])
    expect(input?.widthFt).toBe(bounds.width[0])
    const fence = inputFromSearchParams({ type: "fence", length: "99999", width: "500" })
    expect(fence?.lengthFt).toBe(1000)
    expect(fence?.widthFt).toBe(8)
  })

  it("clamps an absurd height and drops a negative one", () => {
    expect(inputFromSearchParams({ ...base, height: "500" })?.heightFt).toBe(30)
    expect(inputFromSearchParams({ ...base, height: "-3" })?.heightFt).toBe(8)
    expect(inputFromSearchParams({ ...base, height: "9" })?.heightFt).toBe(9)
  })

  it("leaves normal links alone", () => {
    const input = inputFromSearchParams({ ...base, tier: "premium" })
    expect(input?.lengthFt).toBe(12)
    expect(input?.widthFt).toBe(14)
    expect(input?.tier).toBe("premium")
  })

  it("clamps falls back to the typical size for a missing value", () => {
    expect(clampDimension("kitchen", "length", Number.NaN)).toBe(12)
    expect(clampDimension("kitchen", "width", 0)).toBe(14)
    expect(clampDimension("kitchen", "length", 1)).toBe(sizeBounds("kitchen").length[0])
  })
})

describe("city labels", () => {
  it("shows a friendly region name instead of the raw id", () => {
    expect(regionLabel("high-cost")).toBe("High-cost metro")
    expect(regionLabel("midwest")).toBe("Midwest")
    for (const place of planningPlaces()) {
      expect(regionLabel(place.regionId), place.label).not.toBe(place.regionId)
    }
    expect(placeById("national").label).toBe("National average")
  })
})

describe("wizard source", () => {
  const wizard = readFileSync("components/wizard.tsx", "utf8")
  const quick = readFileSync("components/quick-start.tsx", "utf8")

  it("defaults to the national average everywhere and preselects no project", () => {
    expect(wizard).not.toContain("Missoula")
    expect(quick).not.toContain("Missoula")
    // CLEANUP items 3-5: the hero is a job picker only. No canned Size or City dropdowns.
    expect(quick).not.toContain("project.typical")
    expect(quick).not.toContain("planningPlaces")
    expect(quick).toContain("guideSlug")
    expect(wizard).not.toMatch(/useState<ProjectType>\(/)
    expect(wizard).toContain("useState<ProjectType | null>")
    expect(wizard).toContain('id === "single-36"')
    expect(wizard).toContain("Single vanity")
    expect(wizard).toContain("Double vanity")
  })

  it("shows the city and 'materials only' on the mobile bar, and hides the duplicate in-page buttons below lg", () => {
    expect(wizard).toContain("So far · materials only")
    expect(wizard).toContain('data-testid="bar-place"')
    expect(wizard).toContain('"hidden min-h-11 items-center rounded-full bg-brick px-9 py-4 text-[17px] font-semibold text-white lg:inline-flex"')
  })
})
