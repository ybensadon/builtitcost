import Link from "next/link"
import Image from "next/image"
import { projectMeta, tierLabel } from "@/data/projects"
import { DimensionSketch, type SketchSubject } from "@/components/dimension-sketch"
import { formatMoney } from "@/lib/format"
import type { EstimateSummary } from "@/lib/estimates-store"
import { assignCardPhotos } from "@/lib/project-photo"
import { projectSizeLabel } from "@/lib/size-label"
import type { StockPhoto } from "@/data/stock-photos"

export function EstimateCards({ estimates, featured = false }: { estimates: EstimateSummary[]; featured?: boolean }) {
  const photos = assignCardPhotos(estimates)
  return (
    <ul className={featured ? "grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4" : "grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
      {estimates.map((estimate, index) => {
        const project = projectMeta(estimate.projectType)
        const low = estimate.materialTotal + estimate.laborLow
        const high = estimate.materialTotal + estimate.laborHigh
        const size = projectSizeLabel(estimate, estimate.floorArea)
        const place = estimate.city && estimate.state ? `${estimate.city}, ${estimate.state}` : "Location not set"
        const titleHasCity = Boolean(estimate.city && estimate.title.toLowerCase().includes(estimate.city.toLowerCase()))
        const photo = photos[index]
        const subject = subjectFrom(estimate)
        return (
          <li key={estimate.slug} className="min-w-0">
            <Link href={`/estimates/${estimate.slug}`} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-primary/40">
              <CardVisual photo={photo} subject={subject} title={estimate.title} />
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs tracking-wide text-muted-foreground uppercase">
                  {project.name} · {tierLabel[estimate.tier]}
                </p>
                <p className="mt-1 font-display text-lg leading-snug">{estimate.title}</p>
                <p className="mt-2 text-sm">{size}</p>
                {titleHasCity ? null : <p className="text-sm text-muted-foreground">{place}</p>}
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

function CardVisual({ photo, subject, title }: { photo: StockPhoto | null; subject: SketchSubject; title: string }) {
  if (photo) {
    return (
      <div className="relative aspect-[4/3] w-full border-b border-border bg-[#f8f4ec]">
        <Image src={photo.file} alt={`${photo.alt}. ${title}`} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
      </div>
    )
  }
  return <DimensionSketch subject={subject} compact />
}

function subjectFrom(estimate: EstimateSummary): SketchSubject {
  return {
    projectType: estimate.projectType,
    lengthFt: estimate.lengthFt,
    widthFt: estimate.widthFt,
    heightFt: estimate.heightFt,
    variant: estimate.variant,
    floorArea: estimate.floorArea,
  }
}
