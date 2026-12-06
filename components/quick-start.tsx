"use client"

import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { projectList, projectMeta } from "@/data/projects"
import { listHref } from "@/lib/saved-projects"
import { planningInput, planningPlaces, type PlanningPlace } from "@/lib/planning"
import type { ProjectType } from "@/lib/types"

export function QuickStart({ places }: { places: PlanningPlace[] }) {
  const router = useRouter()
  const [type, setType] = useState<ProjectType>("shed")
  const project = projectMeta(type)
  const [sizeIndex, setSizeIndex] = useState(1)
  const [placeId, setPlaceId] = useState(places.find((place) => place.city === "Missoula")?.id ?? places[0]?.id ?? "national")
  const size = project.typical[Math.min(sizeIndex, project.typical.length - 1)]
  const preview = useMemo(() => `${trim(size.length)} × ${trim(size.width)} ft`, [size])

  return (
    <form
      className="mt-8 max-w-[680px]"
      onSubmit={(event) => {
        event.preventDefault()
        const input = planningInput({ type, size: size.length * size.width, placeId, tier: "midrange" })
        input.lengthFt = size.length
        input.widthFt = size.width
        if (size.variant) input.variant = size.variant
        if (project.heightFromWidth) input.heightFt = size.width
        router.push(listHref(input))
      }}
    >
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-2.5 shadow-sm md:flex-row md:flex-wrap md:items-stretch">
        <label className="min-w-[8.5rem] shrink-0 rounded-xl px-4 py-2.5 md:w-[11rem]">
          <span className="block text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Project</span>
          <select value={type} onChange={(event) => { setType(event.target.value as ProjectType); setSizeIndex(1) }} className="mt-0.5 h-11 w-full bg-transparent text-[17px] font-semibold">
            {projectList.map((item) => <option key={item.type} value={item.type}>{item.name}</option>)}
          </select>
        </label>
        <label className="shrink-0 rounded-xl px-4 py-2.5 md:w-[9.5rem]">
          <span className="block text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Size</span>
          <select value={sizeIndex} onChange={(event) => setSizeIndex(Number(event.target.value))} className="mono mt-0.5 h-11 w-full bg-transparent text-[17px] font-semibold whitespace-nowrap">
            {project.typical.map((item, index) => <option key={item.label} value={index}>{sizeOption(type, item)}</option>)}
          </select>
          <span className="sr-only">{preview}</span>
        </label>
        <label className="rounded-xl px-4 py-2.5 md:w-[180px]">
          <span className="block text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">City</span>
          <select value={placeId} onChange={(event) => setPlaceId(event.target.value)} className="mt-0.5 h-11 w-full bg-transparent text-[17px] font-semibold">
            {places.map((place) => <option key={place.id} value={place.id}>{place.label}</option>)}
          </select>
        </label>
        <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brick px-7 py-4 text-[16px] font-semibold whitespace-nowrap text-white shadow-[inset_0_-3px_0_rgba(0,0,0,.2)]">
          Get my list <span aria-hidden>→</span>
        </button>
      </div>
    </form>
  )
}

function trim(value: number): string {
  return Number.isInteger(value) ? String(value) : String(value)
}

function sizeOption(type: ProjectType, row: { length: number; width: number; variant?: string }): string {
  const { length, width } = row
  if (type === "fence" || type === "retaining" || type === "closet") return `${trim(length)} ft`
  if (type === "gutters") return `${trim(length * 2)} ft`
  if (type === "windows") {
    return row.variant === "slider" ? `${Math.max(1, Math.round(length / 6))} doors` : `${Math.max(1, Math.round(length / 4))} windows`
  }
  // Short labels: the select is narrow. The hero always prices mid-range, where a single vanity is the 48 in semi-custom cabinet, and a double is two of them.
  if (type === "vanity") return row.variant === "double" ? "Double" : row.variant === "single-36" ? "36 in" : "48 in"
  return `${trim(length)}×${trim(width)} ft`
}
