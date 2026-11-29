import Link from "next/link"
import { projectMeta, tierLabel } from "@/data/projects"
import { SketchThumb } from "@/components/sketch-thumb"
import { formatMoney } from "@/lib/format"
import type { EstimateSummary } from "@/lib/estimates-store"
import { projectSizeLabel } from "@/lib/size-label"

export function EstimateCards({ estimates, featured = false }: { estimates: EstimateSummary[]; featured?: boolean }) {
  return (
    <ul className={featured ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
      {estimates.map((estimate) => {
        const project = projectMeta(estimate.projectType)
        const low = estimate.materialTotal + estimate.laborLow
        const high = estimate.materialTotal + estimate.laborHigh
        const size = projectSizeLabel(estimate, estimate.floorArea)
        const place = estimate.city && estimate.state ? `${estimate.city}, ${estimate.state}` : "Location not set"
        return (
          <li key={estimate.slug}>
            <Link href={`/estimates/${estimate.slug}`} className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-primary/40">
              <SketchThumb sketch={estimate.sketch} label={estimate.title} />
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs tracking-wide text-muted-foreground uppercase">
                  {project.name} · {tierLabel[estimate.tier]}
                </p>
                <p className="mt-1 font-display text-lg leading-snug">{estimate.title}</p>
                <p className="mt-2 text-sm">{size}</p>
                <p className="text-sm text-muted-foreground">{place}</p>
                <p className="mt-2 text-sm font-medium">{formatMoney(low)}–{formatMoney(high)}</p>
                <p className="text-xs text-muted-foreground">Materials {formatMoney(estimate.materialTotal)} plus labor</p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
