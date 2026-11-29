import Link from "next/link"
import { projectMeta, tierLabel } from "@/data/projects"
import { formatMoney } from "@/lib/format"
import type { EstimateSummary } from "@/lib/estimates-store"

export function EstimateCards({ estimates }: { estimates: EstimateSummary[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {estimates.map((estimate) => {
        const project = projectMeta(estimate.projectType)
        return (
          <li key={estimate.slug}>
            <Link href={`/estimates/${estimate.slug}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary/40">
              <p className="text-xs tracking-wide text-muted-foreground uppercase">
                {project.name} · {tierLabel[estimate.tier]}
                {estimate.city && estimate.state ? ` · ${estimate.city}, ${estimate.state}` : ""}
              </p>
              <p className="mt-1 font-display text-lg leading-snug">{estimate.title}</p>
              <p className="mt-2 text-sm">
                {formatMoney(estimate.materialTotal)} materials
                <span className="text-muted-foreground"> · labor {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}</span>
              </p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
