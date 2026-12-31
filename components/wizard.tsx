"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { unsplashPhotos, unsplashSrc, type ProjectPhotoCredit } from "@/data/photos"
import { projectList, projectMeta, tierLabel } from "@/data/projects"
import { PhotoStart } from "@/components/photo-start"
import { PhotoCredit, PhotoScrim } from "@/components/unsplash-photo"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney } from "@/lib/format"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import {
  clampDimension,
  displayValue,
  isProjectType,
  isTier,
  placeById,
  planningPlaces,
  regionLabel,
  sizeModel,
  startHref,
  startInput,
  startStepFromSearchParams,
  storedValue,
  typicalSizeRow,
  type PlanningPlace,
  type SizeField,
} from "@/lib/planning"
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
  const initialType = params.get("type")
  const places = useMemo(() => planningPlaces(), [])
  const [type, setType] = useState<ProjectType | null>(initialType && isProjectType(initialType) ? initialType : null)
  const [lengthFt, setLengthFt] = useState(() => (type ? clampDimension(type, "length", Number(params.get("length"))) : 0))
  const [widthFt, setWidthFt] = useState(() => (type ? clampDimension(type, "width", Number(params.get("width"))) : 0))
  const [placeId, setPlaceId] = useState(() => {
    const raw = params.get("place")
    return raw && (raw === "national" || places.some((place) => place.id === raw)) ? raw : "national"
  })
  const [variant, setVariant] = useState<string | undefined>(() => {
    const raw = params.get("variant")
    return type && raw && projectMeta(type).variants?.some((item) => item.id === raw) ? raw : undefined
  })
  const [query, setQuery] = useState("")
  const [cityPrompt, setCityPrompt] = useState("")
  const initialTier = params.get("tier")
  const [tier, setTier] = useState<Tier>(initialTier && isTier(initialTier) ? initialTier : "midrange")

  // The URL decides the step. With no project chosen there is nothing to ask about yet, so it is always step 1.
  const step = type ? startStepFromSearchParams(params.get("step"), params.get("type")) : 1
  const project = type ? projectMeta(type) : null
  const model = type ? sizeModel(type) : null
  const place = placeById(placeId)

  const estimate = useMemo(
    () => (type ? computeEstimate(startInput({ type, lengthFt, widthFt, placeId, tier, variant })) : null),
    [type, lengthFt, widthFt, placeId, tier, variant],
  )
  const input = useMemo(
    () => (type ? startInput({ type, lengthFt, widthFt, placeId, tier, variant }) : null),
    [type, lengthFt, widthFt, placeId, tier, variant],
  )

  const trimmedQuery = query.trim().toLowerCase()
  const matches = places.filter((item) => item.label.toLowerCase().includes(trimmedQuery) || regionLabel(item.regionId).toLowerCase().includes(trimmedQuery))
  const filtered = matches.slice(0, 8)

  // Keep the address bar on the current type, size, place, and finish, so reload and share give the same total.
  useEffect(() => {
    if (!type || step < 2) return
    const current = new URL(window.location.href)
    const href = startHref({ type, step: Number(current.searchParams.get("step")) || step, lengthFt, widthFt, placeId, tier, variant })
    if (current.pathname + current.search !== href) window.history.replaceState(window.history.state, "", href)
  }, [type, step, lengthFt, widthFt, placeId, tier, variant])

  function hrefFor(next: { step: number; placeId?: string }): string {
    return startHref({ type: type ?? "kitchen", step: next.step, lengthFt, widthFt, placeId: next.placeId ?? placeId, tier, variant })
  }

  function choose(nextType: ProjectType) {
    const row = typicalSizeRow(nextType)
    setType(nextType)
    setVariant(undefined)
    setLengthFt(row.length)
    setWidthFt(row.width)
    router.push(startHref({ type: nextType, step: 2, lengthFt: row.length, widthFt: row.width, placeId, tier }))
  }

  function go(next: number) {
    router.push(hrefFor({ step: next }))
  }

  function pickPlace(id: string) {
    setPlaceId(id)
    setCityPrompt("")
    router.push(hrefFor({ step: 4, placeId: id }))
  }

  // The mobile Continue on step 3: a typed city that matches one exactly is used, anything else asks.
  function continueFromPlace() {
    if (!trimmedQuery) return go(4)
    if (trimmedQuery === "national average" || trimmedQuery === "national") return pickPlace("national")
    const exact = places.filter((item) => item.label.toLowerCase() === trimmedQuery || item.city.toLowerCase() === trimmedQuery)
    if (exact.length === 1) return pickPlace(exact[0].id)
    setCityPrompt(
      exact.length > 1
        ? "More than one city has that name. Add the state, like “Portland, OR”, or tap one from the list."
        : matches.length
          ? "Tap a city from the list, or clear the box to keep " + place.label + "."
          : "We don’t have that city. Tap National average, or clear the box to keep " + place.label + ".",
    )
  }

  function seeList() {
    if (input) router.push(listHref(input))
  }

  const actionClass = "hidden min-h-16 items-center rounded-full bg-brick px-9 py-4 text-[19px] font-semibold text-white lg:inline-flex"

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
          <Link href="/" className="inline-flex min-h-11 items-center gap-1.5 text-[16px] font-semibold text-ink-soft">Exit <span className="grid size-8 place-items-center rounded-full border border-line bg-white">✕</span></Link>
        </div>
      </div>
      <main className="mx-auto grid w-full max-w-[1280px] flex-1 items-start gap-10 px-5 pt-8 pb-36 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-10 lg:pt-12 lg:pb-32">
        <section>
          {step > 1 ? <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-11 items-center text-[17px] font-semibold text-ink-soft">← Back</button> : null}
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
                  const nextLength = clampDimension(result.type, "length", result.lengthFt)
                  const nextWidth = clampDimension(result.type, "width", result.widthFt)
                  setType(result.type)
                  setVariant(undefined)
                  setLengthFt(nextLength)
                  setWidthFt(nextWidth)
                  router.push(startHref({ type: result.type, step: 2, lengthFt: nextLength, widthFt: nextWidth, placeId, tier }))
                }} />
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[14px] text-ink-mute">Or something else:</span>
                {projectList.filter((item) => !photoByType[item.type]).map((item) => (
                  <button key={item.type} type="button" onClick={() => choose(item.type)} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-3.5 py-2 text-[16px] font-medium">
                    {item.name}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {step === 2 && type && model && project ? (
            <>
              <h1 className="mt-2 font-display text-[44px] leading-[1.02] font-extrabold lg:text-[60px]">{model.heading}</h1>
              <p className="mt-3 text-[18px] text-ink-soft">{model.subheading}</p>
              {model.sinks ? (
                <div className="mt-9 grid gap-4 sm:grid-cols-3">
                  {(project.variants ?? []).map((item) => {
                    const choice = vanityChoice(item.id, item.label)
                    const selected = (variant ?? "single") === item.id
                    return (
                      <button key={item.id} type="button" aria-pressed={selected} onClick={() => setVariant(item.id)} className={`rounded-2xl bg-white p-6 text-left shadow-sm ${selected ? "border-[3px] border-brick" : "border border-line"}`}>
                        <h3 className="font-display text-[26px] font-bold">{choice.title}</h3>
                        <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{choice.copy}</p>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className={`mt-9 grid gap-5 ${model.fields.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {model.fields.map((field) => (
                    <Stepper
                      key={field.dim}
                      field={field}
                      value={displayValue(field, field.dim === "length" ? lengthFt : widthFt)}
                      onChange={(shown) => {
                        const stored = storedValue(field, shown)
                        if (field.dim === "length") setLengthFt(stored)
                        else setWidthFt(stored)
                      }}
                    />
                  ))}
                </div>
              )}
              <div className="mt-10 flex justify-end">
                <button type="button" onClick={() => go(3)} className={actionClass}>Continue →</button>
              </div>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <h1 className="mt-2 font-display text-[44px] leading-[1.02] font-extrabold lg:text-[60px]">Where are you building?</h1>
              <p className="mt-3 text-[18px] text-ink-soft">Prices change by region. The list shows the cities already used on published estimates.</p>
              <input
                value={query}
                onChange={(event) => { setQuery(event.target.value); setCityPrompt("") }}
                onKeyDown={(event) => { if (event.key === "Enter") continueFromPlace() }}
                placeholder="Type a city"
                aria-label="City"
                autoComplete="off"
                className="mt-9 h-14 w-full rounded-2xl border-2 border-brick bg-white px-5 text-[22px]"
              />
              {cityPrompt ? <p role="alert" className="mt-3 text-[15px] font-semibold text-brick">{cityPrompt}</p> : null}
              <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white text-[18px]">
                <button type="button" onClick={() => pickPlace("national")} className={`flex min-h-11 w-full items-center justify-between px-5 py-4 text-left ${placeId === "national" ? "bg-brick-soft" : ""}`}>
                  <span>National average</span><span className="mono text-[13px] text-ink-mute">1.00×</span>
                </button>
                {filtered.map((item) => <CityRow key={item.id} place={item} selected={item.id === placeId} onPick={() => pickPlace(item.id)} />)}
                {trimmedQuery && filtered.length === 0 ? (
                  <p role="status" className="border-t border-line px-5 py-4 text-[16px] text-ink-soft">No matching cities. Check the spelling, or use National average.</p>
                ) : null}
              </div>
              {!trimmedQuery && places.length > filtered.length ? <p className="mt-3 text-[14px] text-ink-mute">Showing {filtered.length} of {places.length} cities. Type to find yours.</p> : null}
              <div className="mt-8 flex justify-end">
                <button type="button" onClick={continueFromPlace} className={actionClass}>Continue →</button>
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
                <button type="button" onClick={seeList} className={actionClass}>View list →</button>
              </div>
            </>
          ) : null}
        </section>
        <aside className="sticky top-8 hidden rounded-[1.75rem] border border-line bg-white p-6 shadow-sm lg:block">
          <h2 className="font-display text-[22px] font-bold">Live preview</h2>
          {estimate && project ? (
            <>
              <p className="mt-1 text-[13px] text-ink-mute">{project.name} · {place.label}</p>
              <div className="mt-5 border-t border-dashed border-line pt-4">
                <div className="text-[11.5px] font-semibold tracking-[.09em] text-ink-mute uppercase">Estimated installed cost</div>
                <div className="mono font-display text-[26px] leading-none font-extrabold">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</div>
                <p className="mt-2 text-[13px] text-ink-soft">Materials {formatMoney(estimate.materialTotal)} plus labor {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}. {installedCaption(project.type)}.</p>
              </div>
            </>
          ) : (
            <p className="mt-3 text-[14px] text-ink-soft">Pick a project and the materials total shows up here.</p>
          )}
        </aside>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 border-t border-line bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
        {estimate ? (
          <div className="min-w-0">
            <div className="text-[11px] font-semibold tracking-wider text-ink-mute uppercase">So far · installed</div>
            <div className="mono font-display text-[18px] leading-none font-extrabold">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</div>
            <div data-testid="bar-place" className="mt-1 truncate text-[12px] text-ink-soft">{place.label}</div>
          </div>
        ) : (
          <div className="text-[14px] text-ink-soft">Pick a project to see a total.</div>
        )}
        {step === 1 || !estimate ? null : step === 3 ? (
          <button type="button" onClick={continueFromPlace} className="inline-flex min-h-14 shrink-0 items-center rounded-full bg-brick px-7 py-3.5 text-[18px] font-semibold text-white">Continue →</button>
        ) : step < 4 ? (
          <button type="button" onClick={() => go(step + 1)} className="inline-flex min-h-14 shrink-0 items-center rounded-full bg-brick px-7 py-3.5 text-[18px] font-semibold text-white">Continue →</button>
        ) : (
          <button type="button" onClick={seeList} className="inline-flex min-h-14 shrink-0 items-center rounded-full bg-brick px-6 py-3.5 text-[18px] font-semibold text-white">View list</button>
        )}
      </div>
    </div>
  )
}

/** Single or double sinks, plus the pinned 36 in cabinet. "single" stays the usual replacement. */
function vanityChoice(id: string, label: string): { title: string; copy: string } {
  if (id === "single-36") return { title: "36 in single", copy: "One 36 inch vanity, the smallest cabinet." }
  if (id === "double") return { title: "Double vanity", copy: "Two sinks, a longer top, and a second faucet." }
  if (id === "single") return { title: "Single vanity", copy: "One sink. The usual replacement." }
  return { title: label, copy: "" }
}

function CityRow({ place, selected, onPick }: { place: PlanningPlace; selected: boolean; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick} className={`flex min-h-11 w-full items-center justify-between gap-3 border-t border-line px-5 py-4 text-left ${selected ? "bg-brick-soft" : ""}`}>
      <span className="font-semibold">{place.label}</span>
      <span className="shrink-0 text-[13px] text-ink-soft">{regionLabel(place.regionId)}</span>
    </button>
  )
}

const HOLD_DELAY_MS = 400
const HOLD_INTERVAL_MS = 80

function Stepper({ field, value, onChange }: { field: SizeField; value: number; onChange: (value: number) => void }) {
  // null means the box shows the current value. A string is what the person is typing.
  const [draft, setDraft] = useState<string | null>(null)
  const latest = useRef(value)
  const timers = useRef<{ delay?: ReturnType<typeof setTimeout>; repeat?: ReturnType<typeof setInterval> }>({})
  const whole = field.unit === "windows"

  useEffect(() => {
    latest.current = value
  }, [value])

  useEffect(() => {
    const active = timers.current
    return () => {
      if (active.delay) clearTimeout(active.delay)
      if (active.repeat) clearInterval(active.repeat)
    }
  }, [])

  function clamp(next: number): number {
    const bounded = Math.min(field.max, Math.max(field.min, next))
    return whole ? Math.round(bounded) : Math.round(bounded * 10) / 10
  }

  function nudge(direction: 1 | -1) {
    const next = clamp(latest.current + direction * field.step)
    latest.current = next
    setDraft(null)
    onChange(next)
  }

  function stop() {
    if (timers.current.delay) clearTimeout(timers.current.delay)
    if (timers.current.repeat) clearInterval(timers.current.repeat)
    timers.current = {}
  }

  function hold(direction: 1 | -1) {
    stop()
    nudge(direction)
    timers.current.delay = setTimeout(() => {
      timers.current.repeat = setInterval(() => nudge(direction), HOLD_INTERVAL_MS)
    }, HOLD_DELAY_MS)
  }

  function commit(text: string) {
    const parsed = Number(text)
    const next = text.trim() === "" || !Number.isFinite(parsed) ? latest.current : clamp(parsed)
    latest.current = next
    setDraft(null)
    onChange(next)
  }

  const unit = field.unit === "windows" ? (value === 1 ? "window" : "windows") : "ft"
  const shown = draft ?? String(value)

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <label htmlFor={`size-${field.dim}`} className="block text-[13px] font-semibold tracking-[.09em] text-ink-mute uppercase">{field.label}</label>
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={value <= field.min}
          onPointerDown={(event) => { if (event.button === 0) hold(-1) }}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onContextMenu={(event) => event.preventDefault()}
          onClick={(event) => { if (event.detail === 0) nudge(-1) }}
          className="size-14 shrink-0 touch-none rounded-full border-2 border-line text-[28px] leading-none select-none disabled:opacity-40"
          aria-label={`Decrease ${field.label}`}
        >−</button>
        <div className="flex min-w-0 items-baseline justify-center">
          <input
            id={`size-${field.dim}`}
            data-testid={`size-${field.dim}`}
            inputMode={whole ? "numeric" : "decimal"}
            autoComplete="off"
            value={shown}
            size={Math.max(2, shown.length)}
            onFocus={(event) => { setDraft(String(value)); event.currentTarget.select() }}
            onChange={(event) => {
              const text = event.target.value.replace(whole ? /[^\d]/g : /[^\d.]/g, "").slice(0, 6)
              setDraft(text)
              const parsed = Number(text)
              if (text && Number.isFinite(parsed) && parsed >= field.min && parsed <= field.max) {
                latest.current = whole ? Math.round(parsed) : parsed
                onChange(latest.current)
              }
            }}
            onBlur={(event) => commit(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur() }}
            aria-label={`${field.label} in ${unit}`}
            className="mono min-w-0 bg-transparent text-center font-display text-[56px]! leading-none font-extrabold sm:text-[64px]!"
          />
          <span className="ml-1 text-[20px] font-semibold text-ink-mute">{unit}</span>
        </div>
        <button
          type="button"
          disabled={value >= field.max}
          onPointerDown={(event) => { if (event.button === 0) hold(1) }}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onContextMenu={(event) => event.preventDefault()}
          onClick={(event) => { if (event.detail === 0) nudge(1) }}
          className="size-14 shrink-0 touch-none rounded-full bg-ink text-[28px] leading-none text-white select-none disabled:opacity-40"
          aria-label={`Increase ${field.label}`}
        >+</button>
      </div>
      <p className="mt-3 text-center text-[12.5px] text-ink-mute">{field.min}–{field.max} {field.unit === "windows" ? "windows" : "ft"}. Type a number or hold a button.</p>
    </div>
  )
}
