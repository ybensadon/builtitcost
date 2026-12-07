import { describe, expect, it } from "vitest"
import { toolList } from "@/data/resources/tools"
import { projectMeta } from "@/data/projects"
import { runTool } from "@/lib/calculators"
import { guideFaqs } from "@/lib/guide-faq"
import { computeEstimate, createInput } from "@/lib/estimate"
import { PROJECT_TYPES, type ProjectType } from "@/lib/types"

/**
 * Materials whose name belongs to one trade. A line may use one of these ids
 * only on the projects listed. Shared fasteners (coated screws, silicone) are
 * not in this list because the priced name is not trade-specific.
 */
const ONLY_ON: Record<string, readonly ProjectType[]> = {
  "form-stake": ["concrete", "driveway"],
  "form-board": ["concrete", "driveway"],
  "expansion-joint": ["concrete", "driveway"],
  sonotube: ["concrete"],
  "ready-mix": ["concrete", "driveway"],
  "gutter-vinyl": ["gutters"],
  "gutter-alum": ["gutters"],
  downspout: ["gutters"],
  "gutter-hanger": ["gutters"],
  "gutter-elbow": ["gutters"],
  "gutter-cap": ["gutters"],
  "gutter-seal": ["gutters"],
  "siding-vinyl": ["siding"],
  "siding-fiber": ["siding", "addition"],
  "siding-trim": ["siding"],
  "siding-starter": ["siding"],
  "siding-nails": ["siding"],
  housewrap: ["siding", "addition"],
  "drip-edge": ["roofing"],
  "tile-edge": ["backsplash"],
  "plywood-floor": ["shed"],
  "window-foam": ["windows"],
  "drip-cap": ["windows"],
  "window-dh": ["windows", "addition"],
  "window-slider": ["windows"],
  "egress-window": ["basement"],
}

function cases(): { type: ProjectType; variant?: string; includeEgress?: boolean }[] {
  const rows: { type: ProjectType; variant?: string; includeEgress?: boolean }[] = []
  for (const type of PROJECT_TYPES) {
    const variants = projectMeta(type).variants
    if (!variants?.length) rows.push({ type })
    else for (const variant of variants) rows.push({ type, variant: variant.id })
  }
  rows.push({ type: "drywall", variant: "patch" })
  rows.push({ type: "basement", includeEgress: true })
  return rows
}

describe("project materials stay on their own trade", () => {
  it("does not put form stakes, gutter parts, or siding trim on unrelated projects", () => {
    const leaks: string[] = []
    for (const row of cases()) {
      const estimate = computeEstimate(
        createInput(row.type, {
          useSketch: false,
          tier: "midrange",
          regionId: "national",
          variant: row.variant,
          includeEgress: row.includeEgress,
        }),
      )
      for (const line of estimate.lines) {
        const allowed = ONLY_ON[line.materialId]
        if (allowed && !allowed.includes(row.type)) {
          leaks.push(`${row.type}${row.variant ? ":" + row.variant : ""} uses ${line.materialId} (${line.name})`)
        }
      }
    }
    expect(leaks).toEqual([])
  })

  it("prices the window guide from window units, foam, and drip cap", () => {
    const { estimate } = {
      estimate: computeEstimate(
        createInput("windows", { useSketch: false, lengthFt: 20, widthFt: 8, tier: "midrange", regionId: "national" }),
      ),
    }
    const ids = estimate.lines.map((line) => line.materialId)
    expect(ids).toEqual(["window-dh", "window-foam", "drip-cap"])
    const faq = guideFaqs("windows").find((item) => item.question.startsWith("How many"))
    expect(faq?.question).toBe("How many windows does this window replacement need?")
    expect(faq?.answer).toContain("5 windows of vinyl double-hung, low-e")
    expect(faq?.answer.toLowerCase()).not.toContain("stake")
  })
})

describe("calculators do not borrow another trade's materials", () => {
  it("keeps form stakes and gutter sealant out of every tool result", () => {
    const banned = ["form stake", "form board", "gutter sealant", "wood form"]
    for (const tool of toolList) {
      const result = runTool(tool.kind, tool.defaults)
      const text = [...result.rows.map((row) => `${row.label} ${row.value} ${row.detail ?? ""}`), ...result.steps]
        .join(" ")
        .toLowerCase()
      for (const phrase of banned) {
        expect(text, tool.slug).not.toContain(phrase)
      }
    }
  })
})
