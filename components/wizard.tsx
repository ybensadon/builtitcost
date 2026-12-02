"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import { unsplashPhotos, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"
import { projectList, projectMeta, tierLabel } from "@/data/projects"
import { PhotoStart } from "@/components/photo-start"
import { PhotoCredit, PhotoScrim } from "@/components/unsplash-photo"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney } from "@/lib/format"
import { planningInput, planningPlaces, placeById, isProjectType } from "@/lib/planning"
import { listHref } from "@/lib/saved-projects"
import type { ProjectType, Tier } from "@/lib/types"

const photoByType: Partial<Record<ProjectType, ProjectPhotoCredit>> = {
  deck: unsplashPhotos.deck,
  fence: unsplashPhotos.fence,
  shed: unsplashPhotos.shed2,
  kitchen: unsplashPhotos.kitchen,
  bathroom: unsplashPhotos.bath,
  painting: unsplashPhotos.paint,
  patio: unsplashPhotos.patio,
  flooring: unsplashPhotos.floor,
}

const tiers: { id: Tier; copy: string }[] = [
  { id: "budget", copy: "Basic, builder-grade materials." },
  { id: "midrange", copy: "Solid everyday materials. The usual starting point." },
  { id: "premium", copy: "Upgraded materials where the price file has a higher grade." },
]

export function Wizard() {
  const router = useRouter()
  const params = useSearchParams()
  const step = Math.min(4, Math.max(1, Number(params.get("step") || "1")))
  const initialType = params.get("type")
  const [type, setType] = useState<ProjectType>(initialType && isProjectType(initialType) ? initialType : "shed")
  const project = projectMeta(type)
  const [lengthFt, setLengthFt] = useState(Number(params.get("length")) || project.typical[1]?.length || project.typical[0].length)
  const [widthFt, setWidthFt] = useState(Number(params.get("width")) || project.typical[1]?.width || project.typical[0].width)
  const places = useMemo(() => planningPlaces(), [])
  const [placeId, setPlaceId] = useState(params.get("place") || places.find((place) => place.city === "Missoula")?.id || places[0]?.id || "national")
  const [query, setQuery] = useState("")
  const [tier, setTier] = useState<Tier>("midrange")

  const input = useMemo(() => {
    const next = planningInput({ type, size: lengthFt * widthFt, placeId, tier })
    next.lengthFt = lengthFt
    next.widthFt = widthFt
    return next
  }, [type, lengthFt, widthFt, placeId, tier])
  const estimate = useMemo(() => computeEstimate(input), [input])
  const filtered = places.filter((place) => place.label.toLowerCase().includes(query.toLowerCase())).slice(0, 8)

  function choose(nextType: ProjectType) {
    const row = projectMeta(nextType).typical[1] ?? projectMeta(nextType).typical[0]
    setType(nextType)
    setLengthFt(row.length)
    setWidthFt(row.width)
    const search = new URLSearchParams({ step: "2", type: nextType, length: String(row.length), width: String(row.width), place: placeId, tier })
    router.push(`/start?${search.toString()}`)
  }

  function go(next: number) {
    const search = new URLSearchParams({ step: String(next), type, length: String(lengthFt), width: String(widthFt), place: placeId, tier })
    router.push(`/start?${search.toString()}`)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="border-b border-line bg-paper">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-6 px-5 lg:px-10">
          <Link href="/" className="font-display text-[21px] font-bold">BuildItCost</Link>
          <div className="hidden max-w-[560px] flex-1 items-center gap-3 md:flex">
            {["Project", "Size", "Place", "Finish"].map((label, index) => (
              <div key={label} className="flex-1">
                <div className={`h-1.5 rounded-full ${index < step ? "bg-brick" : "bg-line"}`} />
                <div className={`mt-1.5 text-[11.5px] font-semibold tracking-wider uppercase ${index + 1 === step ? "text-ink" : "text-ink-mute"}`}>{label}</div>
              </div>
            ))}
          </div>
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-ink-soft">Exit <span className="grid size-8 place-items-center rounded-full border border-line bg-white">✕</span></Link>
        </div>
      </div>
      <main className="mx-auto grid w-full max-w-[1280px] flex-1 items-start gap-10 px-5 pt-8 pb-32 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-10 lg:pt-12">
        <section>
          {step > 1 ? <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-ink-soft">← Back</button> : null}
          <div className="mt-2 text-[13px] font-semibold tracking-[.1em] text-brick uppercase">Question {step} of 4</div>
          {step === 1 ? (
            <>
              <h1 className="mt-2 font-display text-[44px] leading-[1.02] font-extrabold lg:text-[60px]">What are you building?</h1>
              <p className="mt-3 text-[18px] text-ink-soft">Pick the closest match. You can change it later.</p>
              <div className="mt-8 grid grid-cols-2 gap-3.5 md:grid-cols-4">
                {(Object.keys(photoByType) as ProjectType[]).map((item) => {
                  const photo = photoByType[item]
                  if (!photo) return null
                  const selected = item === type
                  return (
                    <div key={item} className={`relative aspect-square overflow-hidden rounded-2xl ${selected ? "ring-4 ring-brick ring-offset-4 ring-offset-paper" : ""}`}>
                      <button type="button" onClick={() => choose(item)} className="block size-full text-left">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={unsplashSrc(photo, 560, 560)} alt="" className="size-full object-cover" />
                        <PhotoScrim />
                        <span className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 pt-12 pb-3 text-left font-display text-[22px] leading-none font-bold text-white sm:text-[24px]">{projectMeta(item).name}</span>
                      </button>
                      <PhotoCredit photo={photo} className="absolute top-0 right-0" />
                    </div>
                  )
                })}
              </div>
              <div className="mt-6">
                <PhotoStart onUse={(result) => {
                  setType(result.type)
                  setLengthFt(result.lengthFt)
                  setWidthFt(result.widthFt)
                  const search = new URLSearchParams({ step: "2", type: result.type, length: String(result.lengthFt), width: String(result.widthFt), place: placeId, tier })
                  router.push(`/start?${search.toString()}`)
                }} />
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[14px] text-ink-mute">Or something else:</span>
                {projectList.filter((item) => !photoByType[item.type]).map((item) => (
                  <button key={item.type} type="button" onClick={() => choose(item.type)} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3.5 text-[14.5px] font-medium">
                    {item.name}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {step === 2 ? (
            <>
              <h1 className="mt-2 font-display text-[44px] leading-[1.02] font-extrabold lg:text-[60px]">How big is the {project.name.toLowerCase()}?</h1>
              <p className="mt-3 text-[18px] text-ink-soft">Rough is fine. You can fine-tune it on the next page.</p>
              <div className="mt-9 grid gap-5 sm:grid-cols-2">
                <Stepper label="Length" value={lengthFt} onChange={setLengthFt} />
                <Stepper label="Width" value={widthFt} onChange={setWidthFt} />
              </div>
              <div className="mt-10 flex justify-end">
                <button type="button" onClick={() => go(3)} className="inline-flex min-h-11 items-center rounded-full bg-brick px-9 py-4 text-[17px] font-semibold text-white">Continue →</button>
              </div>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <h1 className="mt-2 font-display text-[44px] leading-[1.02] font-extrabold lg:text-[60px]">Where are you building?</h1>
              <p className="mt-3 text-[18px] text-ink-soft">Prices change by region. The list shows the cities already used on published estimates.</p>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a city" className="mt-9 h-14 w-full rounded-2xl border-2 border-brick bg-white px-5 text-[22px]" />
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white text-[18px]">
                <button type="button" onClick={() => { setPlaceId("national"); go(4) }} className="flex min-h-11 w-full items-center justify-between px-5 py-4 text-left">
                  <span>National average</span><span className="mono text-[13px] text-ink-mute">1.00×</span>
                </button>
                {filtered.map((place) => (
                  <button key={place.id} type="button" onClick={() => { setPlaceId(place.id); go(4) }} className={`flex min-h-11 w-full items-center justify-between border-t border-line px-5 py-4 text-left ${place.id === placeId ? "bg-brick-soft" : ""}`}>
                    <span className="font-semibold">{place.label}</span>
                    <span className="mono text-[13px] text-ink-soft">{place.regionId}</span>
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {step === 4 ? (
            <>
              <h1 className="mt-2 font-display text-[44px] leading-[1.02] font-extrabold lg:text-[60px]">What level of finish?</h1>
              <p className="mt-3 text-[18px] text-ink-soft">This picks the grade of each material on your list. The descriptions are plain words for the three tiers already in the price file.</p>
              <div className="mt-9 grid gap-4 md:grid-cols-3">
                {tiers.map((item) => (
                  <button key={item.id} type="button" onClick={() => setTier(item.id)} className={`rounded-2xl bg-white p-6 text-left shadow-sm ${tier === item.id ? "border-[3px] border-brick" : "border border-line"}`}>
                    <h3 className="font-display text-[26px] font-bold">{tierLabel[item.id]}</h3>
                    <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{item.copy}</p>
                  </button>
                ))}
              </div>
              <p className="mt-6 text-[14px] text-ink-mute">
                Want every field? <Link href="/workspace" className="font-semibold text-brick">Open the advanced form</Link>.
              </p>
              <div className="mt-8 flex justify-end">
                <button type="button" onClick={() => router.push(listHref(input))} className="inline-flex min-h-11 items-center rounded-full bg-brick px-9 py-4 text-[17px] font-semibold text-white">See my shopping list →</button>
              </div>
            </>
          ) : null}
        </section>
        <aside className="sticky top-8 hidden rounded-[1.75rem] border border-line bg-white p-6 shadow-sm lg:block">
          <h2 className="font-display text-[22px] font-bold">Live preview</h2>
          <p className="mt-1 text-[13px] text-ink-mute">{project.name} · {placeById(placeId).label}</p>
          <div className="mt-5 border-t border-dashed border-line pt-4">
            <div className="text-[11.5px] font-semibold tracking-[.09em] text-ink-mute uppercase">Materials only</div>
            <div className="mono font-display text-[32px] leading-none font-extrabold">{formatMoney(estimate.materialTotal)}</div>
            <p className="mt-2 text-[13px] text-ink-soft">Labor is a separate range on the list. It is not in this number.</p>
          </div>
        </aside>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 border-t border-line bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-ink-mute uppercase">So far</div>
          <div className="mono font-display text-[22px] leading-none font-extrabold">{formatMoney(estimate.materialTotal)}</div>
        </div>
        {step < 4 ? <button type="button" onClick={() => go(step + 1)} className="inline-flex min-h-11 items-center rounded-full bg-brick px-7 py-3.5 font-semibold text-white">Continue →</button> : <button type="button" onClick={() => router.push(listHref(input))} className="inline-flex min-h-11 items-center rounded-full bg-brick px-6 py-3.5 font-semibold text-white">See my list</button>}
      </div>
    </div>
  )
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="text-[13px] font-semibold tracking-[.09em] text-ink-mute uppercase">{label}</div>
      <div className="mt-3 flex items-center justify-between">
        <button type="button" onClick={() => onChange(Math.max(1, value - 1))} className="size-14 rounded-full border-2 border-line text-[28px] leading-none" aria-label={`Decrease ${label}`}>−</button>
        <div className="text-center"><span className="mono font-display text-[64px] leading-none font-extrabold">{value}</span><span className="ml-1 text-[22px] font-semibold text-ink-mute">ft</span></div>
        <button type="button" onClick={() => onChange(value + 1)} className="size-14 rounded-full bg-ink text-[28px] leading-none text-white" aria-label={`Increase ${label}`}>+</button>
      </div>
    </div>
  )
}
