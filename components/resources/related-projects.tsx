import { EstimateCards } from "@/components/estimate-cards"
import { listEstimates, type EstimateSummary } from "@/lib/estimates-store"
import type { ProjectType } from "@/lib/types"

export async function RelatedProjects({ types }: { types: ProjectType[] }) {
  const seen = new Set<string>()
  const estimates: EstimateSummary[] = []
  try {
    for (const projectType of types) {
      const rows = await listEstimates({ projectType, indexableOnly: true, caps: "hub", take: 4 })
      for (const row of rows) {
        if (seen.has(row.slug)) continue
        seen.add(row.slug)
        estimates.push(row)
        if (estimates.length >= 4) break
      }
      if (estimates.length >= 4) break
    }
  } catch {
    return null
  }
  if (estimates.length === 0) return null
  return (
    <section>
      <h2 className="text-2xl">Related project pages</h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
        Estimates in the library use the same quantity rules as these tools, then price the materials and keep labor separate.
      </p>
      <div className="mt-4">
        <EstimateCards estimates={estimates} featured />
      </div>
    </section>
  )
}
