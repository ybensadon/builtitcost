import Link from "next/link"
import { projectMeta } from "@/data/projects"
import { isIndexedLocation } from "@/lib/location-index"
import { listEstimates, listLocations } from "@/lib/estimates-store"
import type { ProjectType } from "@/lib/types"

/**
 * Indexable cities that have a public estimate of this type, linked.
 * Cities whose location page is noindex are named in plain text.
 */
export async function CostsByCity({ projectType }: { projectType: ProjectType }) {
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  let locations: Awaited<ReturnType<typeof listLocations>> = []
  try {
    ;[estimates, locations] = await Promise.all([
      listEstimates({ projectType, indexableOnly: true, caps: "none", take: 400 }),
      listLocations(),
    ])
  } catch {
    return null
  }
  const bySlug = new Map(locations.map((location) => [location.slug, location]))
  const seen = new Set<string>()
  const rows: { slug: string; label: string; href?: string }[] = []
  for (const estimate of estimates) {
    if (!estimate.locationSlug || seen.has(estimate.locationSlug)) continue
    seen.add(estimate.locationSlug)
    const location = bySlug.get(estimate.locationSlug)
    if (!location) continue
    const label = `${location.city}, ${location.state}`
    rows.push({
      slug: location.slug,
      label,
      href: isIndexedLocation(location) ? `/locations/${location.slug}` : undefined,
    })
  }
  rows.sort((a, b) => a.label.localeCompare(b.label))
  if (rows.length === 0) return null
  const project = projectMeta(projectType)
  return (
    <section>
      <h2 className="text-2xl">Costs by city</h2>
      <p className="mt-2 text-base leading-7 text-muted-foreground">
        Indexable city pages that already have a {project.name.toLowerCase()} estimate. A city with too few estimates is named, not linked.
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {rows.map((row) => (
          <li key={row.slug} className="text-base">
            {row.href ? (
              <Link href={row.href} className="font-medium text-primary underline-offset-4 hover:underline">
                {row.label}
              </Link>
            ) : (
              <span>{row.label}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
