import { projectMeta } from "@/data/projects"
import { hubCopy } from "@/data/hub-copy"
import { buildFaq } from "@/lib/content"
import { computeEstimate, createInput } from "@/lib/estimate"
import type { ComputedEstimate, EstimateInput, FaqItem, ProjectType } from "@/lib/types"

/** Mid-range national estimate for the guide's middle typical size. Same inputs as the cost table. */
export function typicalGuideEstimate(type: ProjectType): { input: EstimateInput; estimate: ComputedEstimate } {
  const meta = projectMeta(type)
  const row = meta.typical[Math.min(1, meta.typical.length - 1)]
  const input = createInput(type, {
    useSketch: false,
    lengthFt: row.length,
    widthFt: row.width,
    heightFt: meta.heightFromWidth ? row.width : undefined,
    variant: row.variant,
    tier: "midrange",
    regionId: "national",
  })
  return { input, estimate: computeEstimate(input) }
}

/** Hub FAQs first, then enough shared estimate questions to stay in the usual range. Pages with a full published FAQ keep two materials questions under it. */
export function guideFaqs(type: ProjectType): FaqItem[] {
  const { input, estimate } = typicalGuideEstimate(type)
  const extra = hubCopy[type]?.faqs ?? []
  const generated = buildFaq(input, estimate)
  if (extra.length >= 6) {
    const labor = generated.find((item) => item.question === "Does this include labor?")
    const others = generated.filter((item) => item !== labor)
    return [...extra, ...(labor ? [labor] : []), ...others.slice(0, 1)]
  }
  const remaining = Math.max(0, 6 - extra.length)
  return [...extra, ...generated.slice(0, remaining)]
}
