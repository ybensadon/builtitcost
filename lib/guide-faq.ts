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

/** Four to six questions: optional hub FAQs first, then the shared estimate FAQ builder. */
export function guideFaqs(type: ProjectType): FaqItem[] {
  const { input, estimate } = typicalGuideEstimate(type)
  const extra = hubCopy[type]?.faqs ?? []
  const remaining = Math.max(0, 6 - extra.length)
  return [...extra, ...buildFaq(input, estimate).slice(0, remaining)]
}
