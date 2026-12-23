import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { computeEstimate, createInput, defaultFloorMaterial } from "@/lib/estimate"
import { inputFromSearchParams, workspacePrefillFromSearchParams } from "@/lib/planning"

const GUIDE_PAGE = readFileSync("app/guides/[slug]/page.tsx", "utf8")
const BASEMENT_BUTTON =
  GUIDE_PAGE.match(/"1000-sq-ft-basement-finishing-cost":\s*"([^"]+)"/)?.[1] ?? ""

function queryFromHref(href: string) {
  return Object.fromEntries(new URL(href, "http://localhost").searchParams)
}

function floorLine(input: NonNullable<ReturnType<typeof inputFromSearchParams>>) {
  return computeEstimate(input).lines.find((line) => line.id === "basement-floor")
}

describe("basement sample-job floor param", () => {
  it("points the basement guide button at a 40x25 workspace URL with LVP", () => {
    expect(BASEMENT_BUTTON).toBe("/workspace?type=basement&length=40&width=25&floor=lvp")
    expect(GUIDE_PAGE).toContain('href={SAMPLE_JOB_ESTIMATOR[guide.slug]}')
    expect(GUIDE_PAGE).toContain("Load into estimator &amp; adjust for my ZIP")
  })

  it("opens the workspace with LVP when the floor param is present", () => {
    const fromButton = inputFromSearchParams(queryFromHref(BASEMENT_BUTTON))
    expect(fromButton).not.toBeNull()
    expect(fromButton!.projectType).toBe("basement")
    expect(fromButton!.lengthFt).toBe(40)
    expect(fromButton!.widthFt).toBe(25)
    expect(fromButton!.floorMaterial).toBe("lvp")
    expect(fromButton!.finishes.floor).toBe("lvp")
    expect(floorLine(fromButton!)?.materialId).toBe("floor-lvp")

    const typeOnly = workspacePrefillFromSearchParams({ type: "basement", floor: "lvp" })
    expect(typeOnly?.floorMaterial).toBe("lvp")
    expect(floorLine(typeOnly!)?.materialId).toBe("floor-lvp")
  })

  it("keeps the default basement floor when the floor param is missing or invalid", () => {
    expect(defaultFloorMaterial("basement", "midrange")).toBe("engineered")
    expect(createInput("basement").floorMaterial).toBe("engineered")

    const sizedDefault = inputFromSearchParams({ type: "basement", length: "40", width: "25" })
    expect(sizedDefault?.floorMaterial).toBe("engineered")
    expect(floorLine(sizedDefault!)?.materialId).toBe("floor-engineered")

    const typeOnlyDefault = workspacePrefillFromSearchParams({ type: "basement" })
    expect(typeOnlyDefault).toBeNull()
    expect(createInput("basement").floorMaterial).toBe("engineered")

    for (const floor of ["", "oak", "LVP", "luxury-vinyl", "engineered-wood"]) {
      const invalid = inputFromSearchParams({ type: "basement", length: "40", width: "25", floor })
      expect(invalid?.floorMaterial, floor).toBe("engineered")
    }

    const otherGuide = GUIDE_PAGE.match(/"20x20-concrete-slab-cost":\s*"([^"]+)"/)?.[1]
    expect(otherGuide).toBe("/workspace?type=concrete&length=20&width=20&variant=slab-4")
    const kitchen = GUIDE_PAGE.match(/"10x10-kitchen-remodel-cost":\s*"([^"]+)"/)?.[1]
    expect(kitchen).toBe("/workspace?type=kitchen&length=10&width=10")
  })
})
