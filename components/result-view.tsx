"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { difficulty } from "@/data/difficulty"
import { planFor } from "@/data/plans"
import { PRICE_AS_OF } from "@/data/prices"
import { projectMeta, tierLabel } from "@/data/projects"
import { photoForProject } from "@/data/photos"
import { BuildChecklist } from "@/components/build-checklist"
import { DimensionSketch } from "@/components/dimension-sketch"
import { DiyPanel } from "@/components/diy-panel"
import { IsoPreview } from "@/components/iso-preview"
import { SharePanel } from "@/components/share-panel"
import { ShoppingList } from "@/components/shopping-list"
import { TierPreview } from "@/components/tier-preview"
import { UnsplashPhoto } from "@/components/unsplash-photo"
import { MobileSummaryBar } from "@/components/mobile-summary-bar"
import { estimateToCsv } from "@/lib/csv"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney } from "@/lib/format"
import { formatInstalledRange, formatInstalledRangeWhole, installedCaption } from "@/lib/labor"
import { adjustedTotal } from "@/lib/owned-qty"
import { workspaceHref } from "@/lib/planning"
import { shortHeadline } from "@/lib/size-label"
import type { EstimateInput, FaqItem } from "@/lib/types"

export function ResultView({
  initialInput,
  narrative,
  faq = [],
  slug = "",
}: {
  initialInput: EstimateInput
  narrative?: string
  faq?: FaqItem[]
  slug?: string
}) {
  const [input, setInput] = useState(initialInput)
  const [tab, setTab] = useState<"sketch" | "preview" | "photos">("sketch")
  const [shareOpen, setShareOpen] = useState(false)
  const [permitOpen, setPermitOpen] = useState(false)
  const [groupBy, setGroupBy] = useState<"category" | "aisle">("category")
  const [showOwned, setShowOwned] = useState(false)
  const [owned, setOwned] = useState<Record<string, number>>({})
  const [ownedTools, setOwnedTools] = useState<Record<string, boolean>>({})
  const estimate = useMemo(() => computeEstimate(input), [input])
  const project = projectMeta(input.projectType)
  const plan = planFor(input.projectType)
  const hard = difficulty[input.projectType]
  const timeline = plan.timeline(estimate.floorArea, input.tier)
  const photo = photoForProject(input.projectType)
  const storageKey = slug || `${input.projectType}-${input.lengthFt}-${input.widthFt}`
  useEffect(() => {
    try {
      const ownedRaw = localStorage.getItem(`builditcost.owned.${storageKey}`)
      const toolsRaw = localStorage.getItem(`builditcost.tools.${storageKey}`)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore device-only owned quantities after mount
      if (ownedRaw) setOwned(JSON.parse(ownedRaw) as Record<string, number>)
      if (toolsRaw) setOwnedTools(JSON.parse(toolsRaw) as Record<string, boolean>)
    } catch {
      setOwned({})
    }
  }, [storageKey])
  const headline = shortHeadline(input)
  const materialsTotal = adjustedTotal(estimate.lines, owned)
  const durationDetail = timeline.detail.replace(hard.note, "").replace(/^[\s.]+/, "").trim() || timeline.detail
  const paragraphs = narrative?.split(/\n\n/).filter(Boolean) ?? []
  const subject = {
    projectType: input.projectType,
    lengthFt: input.lengthFt,
    widthFt: input.widthFt,
    heightFt: input.heightFt,
    variant: input.variant || "",
    floorArea: estimate.floorArea,
  }

  function downloadCsv() {
    const blob = new Blob([estimateToCsv(estimate.lines, estimate.materialTotal)], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "shopping-list.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-5">
        <div className="flex items-center gap-5">
          {photo ? (
            <div className="relative hidden size-[92px] shrink-0 overflow-hidden rounded-2xl shadow-sm sm:block">
              {/* Too small for a readable credit; the footer credits every Unsplash photo on the page. */}
              <UnsplashPhoto photo={photo} width={300} height={300} className="size-full object-cover" alt="" />
            </div>
          ) : null}
          <div>
            <div className="text-[12.5px] font-semibold tracking-[.1em] text-brick uppercase">
              {project.name} · {tierLabel[input.tier]} · {Math.round(estimate.floorArea).toLocaleString("en-US")} sq ft
            </div>
            <h1 className="mt-1 font-display text-[38px] leading-[1.02] font-extrabold lg:text-[52px]">{headline}</h1>
            <p className="mt-1.5 text-[16px] text-ink-soft">A sample plan, with costs and materials broken down. Prices from the {PRICE_AS_OF} price file.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[16px] font-semibold">
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-white">Print plan</button>
          <button type="button" onClick={() => setShareOpen(true)} className="min-h-12 rounded-full border border-line bg-white px-5 py-2.5">Share link</button>
          <Link href={`/${project.guideSlug}`} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-5 py-2.5" aria-label="Back to the cost page">View costs</Link>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Cue icon="time" label="How long" title={timeline.label.replace(" on site", "")} detail={durationDetail} />
        <Cue icon="hard" label="How hard" title={hard.level} detail={`${plan.tools.slice(0, 3).join(", ")}. ${hard.note}`} dots={hard.dots} />
        <Cue icon="tools" label="Tools" title={`${plan.tools.length} tools`} detail={`${plan.tools.slice(0, 3).join(", ")} and ${Math.max(0, plan.tools.length - 3)} more.`} href="#tools" />
        <Cue icon="permit" label="Permit" title={plan.permits[0]?.title ?? "Check locally"} detail={plan.permits[0]?.detail ?? "Ask your building department."} clamp={!permitOpen} onMore={() => setPermitOpen(true)} href="#permits" />
      </div>

      {/* Installed total leads, then the materials list. How-to sections follow, collapsed. */}
      <div className="mt-9 grid items-start gap-8 lg:grid-cols-12 lg:gap-6">
        <aside className="min-w-0 lg:col-span-12">
          <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm">
            <div className="text-[11.5px] font-semibold tracking-[.09em] text-ink-mute uppercase">Estimated installed cost</div>
            <div className="mono mt-1 font-display text-[26px] leading-none font-extrabold">{formatInstalledRange(materialsTotal, estimate.laborLow, estimate.laborHigh)}</div>
            <p className="mt-2 text-[13.5px] text-ink-soft">
              Materials {formatMoney(materialsTotal)}. Labor {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}. {installedCaption(input.projectType)}.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <NumberField label="Length" value={input.lengthFt} onChange={(lengthFt) => setInput({ ...input, lengthFt })} />
              <NumberField label="Width" value={input.widthFt} onChange={(widthFt) => setInput({ ...input, widthFt })} />
              <div>
                <div className="text-[14px] font-semibold">Where is it?</div>
                <p className="mt-2.5 flex min-h-11 items-center justify-between gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-[15px] font-medium">
                  {input.city && input.state ? `${input.city}, ${input.state}` : "National average"}
                  <span className="mono text-[12px] text-ink-mute">{estimate.regionLabel} · {estimate.multiplier}×</span>
                </p>
              </div>
              <Link href={workspaceHref(input)} className="btn-tertiary self-end text-[16px]">Sketch layout</Link>
            </div>
          </section>
        </aside>

        <div className="min-w-0 lg:col-span-12">
          <ShoppingList
            lines={estimate.lines}
            laborLow={estimate.laborLow}
            laborHigh={estimate.laborHigh}
            regionLabel={estimate.regionLabel}
            multiplier={estimate.multiplier}
            priceAsOf={PRICE_AS_OF}
            storageKey={storageKey}
            groupBy={groupBy}
            onGroupBy={setGroupBy}
            owned={owned}
            showOwned={showOwned}
            onToggleOwned={() => setShowOwned((value) => !value)}
            onOwned={(id, quantity) => {
              setOwned((current) => {
                const next = { ...current, [id]: quantity }
                localStorage.setItem(`builditcost.owned.${storageKey}`, JSON.stringify(next))
                return next
              })
            }}
            onPrint={() => window.print()}
            onShare={() => setShareOpen(true)}
            onCsv={downloadCsv}
          />
        </div>

        <div className="min-w-0 space-y-4 lg:col-span-8">
          <Collapsed title="Could you do it yourself?">
            <DiyPanel type={input.projectType} />
          </Collapsed>
          <Collapsed title="Build checklist">
            <BuildChecklist steps={plan.steps} lines={estimate.lines} storageKey={storageKey} />
          </Collapsed>
          <Collapsed title="Tools & permits" id="tools">
            <p className="text-[14.5px] text-ink-soft">Tick what you already own. The rest is to buy or rent, and none of it is in the materials total.</p>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-[15px] font-medium md:grid-cols-3">
              {plan.tools.map((tool) => (
                <li key={tool}>
                  <label className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-3">
                    <input
                      type="checkbox"
                      checked={Boolean(ownedTools[tool])}
                      onChange={() => {
                        setOwnedTools((current) => {
                          const next = { ...current, [tool]: !current[tool] }
                          localStorage.setItem(`builditcost.tools.${storageKey}`, JSON.stringify(next))
                          return next
                        })
                      }}
                      className="size-5 accent-sage"
                    />
                    <span className={ownedTools[tool] ? "text-ink-mute line-through" : ""}>{tool}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[14px] text-ink-soft">To buy or rent: {plan.tools.filter((tool) => !ownedTools[tool]).join(", ") || "nothing else"}.</p>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div id="permits" className="rounded-[1.25rem] border border-line bg-sand p-5">
                <h3 className="font-display text-[20px] font-bold">Check before you build</h3>
                <ul className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-ink-soft">
                  {plan.permits.map((item) => (
                    <li key={item.id}><b className="text-ink">{item.title}.</b> {item.detail}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[1.25rem] border border-tape/50 bg-tape-soft p-5">
                <h3 className="font-display text-[20px] font-bold">Watch out</h3>
                <ul className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-ink-soft">
                  {plan.watchouts.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          </Collapsed>
          <Collapsed title="Paying over time?">
            <p className="text-[15px] text-ink-soft">
              The <Link href="/tools/financing-calculator" className="font-semibold text-brick underline underline-offset-2">payment calculator</Link> shows monthly payments for any total.
            </p>
          </Collapsed>
          <Collapsed title="Sketch & 3D">
            <div className="inline-flex rounded-full bg-sand p-1 text-[16px] font-semibold">
              {(["sketch", "preview", "photos"] as const).map((item) => (
                <button key={item} type="button" onClick={() => setTab(item)} className={`min-h-12 rounded-full px-4 py-2 ${tab === item ? "bg-white shadow-sm" : "text-ink-soft"}`} aria-label={item === "preview" ? "3D preview" : undefined}>
                  {item === "sketch" ? "Sketch" : item === "preview" ? "3D" : "Photos"}
                </button>
              ))}
            </div>
            <div className="mt-4 overflow-hidden rounded-2xl border border-line">
              {tab === "sketch" ? <DimensionSketch subject={subject} compact /> : null}
              {tab === "preview" ? <IsoPreview input={input} /> : null}
              {tab === "photos" ? (
                photo ? <UnsplashPhoto photo={photo} width={1400} height={900} className="aspect-[16/10] w-full object-cover" linked /> : <p className="p-6 text-sm text-ink-soft">No photo for this project type yet.</p>
              ) : null}
            </div>
            {tab === "sketch" ? <p className="mt-2 text-[12.5px] text-ink-mute">Planning sketch, not a survey.</p> : null}
          </Collapsed>
          <Collapsed title="Quality levels">
            <div className="text-[14px] font-semibold">Finish level</div>
            <div className="mt-2.5 grid max-w-md grid-cols-3 rounded-full bg-sand p-1 text-[16px] font-semibold">
              {(["budget", "midrange", "premium"] as const).map((tier) => (
                <button key={tier} type="button" onClick={() => setInput({ ...input, tier })} className={`min-h-12 rounded-full py-2 ${input.tier === tier ? "bg-white shadow-sm" : "text-ink-soft"}`}>
                  {tierLabel[tier]}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <TierPreview input={input} />
            </div>
          </Collapsed>

          {paragraphs.length > 0 ? (
            <section className="max-w-3xl space-y-4 pt-6 text-[17px] leading-7 text-ink-soft">
              <h2 className="font-display text-[34px] font-extrabold text-ink">The full note</h2>
              {paragraphs.map((paragraph) => <p key={paragraph.slice(0, 48)}>{paragraph}</p>)}
            </section>
          ) : null}

          {faq.length > 0 ? (
            <section className="divide-y divide-line border-y border-line">
              {faq.map((item) => (
                <details key={item.question} className="group py-5">
                  <summary className="flex items-center justify-between gap-6">
                    <span className="font-display text-[21px] font-semibold">{item.question}</span>
                    <span className="chev grid size-9 shrink-0 place-items-center rounded-full border border-line bg-white">+</span>
                  </summary>
                  <p className="mt-3 max-w-[620px] text-[16.5px] leading-relaxed text-ink-soft">{item.answer}</p>
                </details>
              ))}
            </section>
          ) : null}

          <section className="grid gap-4 pt-4 sm:grid-cols-2">
            <NextCard kicker="Got a quote?" href="/quote-checker" title="Check a contractor’s total against this list" />
            <NextCard kicker="Want the math?" href="/methodology" title="How this list was counted" />
          </section>
        </div>
      </div>

      <MobileSummaryBar label="Installed cost" value={formatInstalledRangeWhole(materialsTotal, estimate.laborLow, estimate.laborHigh)} href="#shopping-list" action="Materials" testId="list-mobile-bar" />
      <SharePanel input={input} name={headline} materialTotal={estimate.materialTotal} open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  )
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-[14px] font-semibold">{label}</span>
        <span className="mono text-[16px] font-semibold">{value} ft</span>
      </span>
      <input
        type="range"
        min={1}
        max={80}
        step={1}
        value={Math.round(value)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 h-11 w-full accent-brick"
      />
    </label>
  )
}

function Cue({
  label,
  title,
  detail,
  dots,
  href,
  clamp,
  onMore,
}: {
  icon: string
  label: string
  title: string
  detail: string
  dots?: number
  href?: string
  clamp?: boolean
  onMore?: () => void
}) {
  return (
    <div className="relative flex flex-col items-start gap-3 rounded-2xl border border-line bg-white p-4 lg:flex-row lg:p-5">
      <div>
        <div className="text-[11.5px] font-semibold tracking-[.09em] text-ink-mute uppercase">{label}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 font-display text-[22px] leading-tight font-bold">
          {title}
          {dots ? (
            <span className="flex gap-1" aria-hidden>
              {[1, 2, 3].map((dot) => <i key={dot} className={`size-2.5 rounded-full ${dot <= dots ? "bg-sage" : "bg-line"}`} />)}
            </span>
          ) : null}
        </div>
        <p className={`mt-0.5 text-[13px] leading-snug text-ink-soft ${clamp ? "line-clamp-2" : ""}`}>
          {detail}{" "}
          {href && !clamp ? <a href={href} className="font-medium text-brick underline underline-offset-2">See list</a> : null}
        </p>
        {clamp && onMore ? <button type="button" onClick={onMore} className="mt-1 min-h-11 text-[16px] font-semibold text-brick">More</button> : null}
      </div>
    </div>
  )
}

function NextCard({ kicker, href, title }: { kicker: string; href: string; title: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-line bg-white p-5">
      <div className="text-[11.5px] font-semibold tracking-[.09em] text-brick uppercase">{kicker}</div>
      <div className="mt-1 font-display text-[20px] font-bold">{title} →</div>
    </Link>
  )
}

function Collapsed({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <details id={id} className="group rounded-[1.25rem] border border-line bg-white p-5 shadow-sm lg:p-6">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-[21px] font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-sand text-sm transition group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  )
}
