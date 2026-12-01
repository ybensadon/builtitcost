"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { difficulty } from "@/data/difficulty"
import { planFor } from "@/data/plans"
import { PRICE_AS_OF } from "@/data/prices"
import { projectMeta, tierLabel } from "@/data/projects"
import { photoForProject } from "@/data/photos"
import { DimensionSketch } from "@/components/dimension-sketch"
import { IsoPreview } from "@/components/iso-preview"
import { SharePanel } from "@/components/share-panel"
import { ShoppingList } from "@/components/shopping-list"
import { UnsplashPhoto } from "@/components/unsplash-photo"
import { estimateToCsv } from "@/lib/csv"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney } from "@/lib/format"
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
  const estimate = useMemo(() => computeEstimate(input), [input])
  const project = projectMeta(input.projectType)
  const plan = planFor(input.projectType)
  const hard = difficulty[input.projectType]
  const timeline = plan.timeline(estimate.floorArea, input.tier)
  const photo = photoForProject(input.projectType)
  const headline = shortHeadline(input)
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
              <UnsplashPhoto photo={photo} width={300} height={300} className="size-full object-cover" alt="" />
            </div>
          ) : null}
          <div>
            <div className="text-[12.5px] font-semibold tracking-[.1em] text-brick uppercase">
              {project.name} · {tierLabel[input.tier]} · {Math.round(estimate.floorArea).toLocaleString("en-US")} sq ft
            </div>
            <h1 className="mt-1 font-display text-[38px] leading-[1.02] font-extrabold lg:text-[52px]">{headline}</h1>
            <p className="mt-1.5 text-[16px] text-ink-soft">Your shopping list, with the waste already counted. Prices from the {PRICE_AS_OF} price file.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[14.5px] font-semibold">
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-white">Print list</button>
          <button type="button" onClick={() => setShareOpen(true)} className="min-h-11 rounded-full border border-line bg-white px-5 py-2.5">Share link</button>
          <Link href="/start" className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-5 py-2.5">Start over</Link>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Cue icon="time" label="How long" title={timeline.label.replace(" on site", "")} detail={timeline.detail.startsWith(hard.note) ? timeline.detail.slice(hard.note.length).replace(/^[\s.]+/, "") || timeline.detail : timeline.detail} />
        <Cue icon="hard" label="How hard" title={hard.level} detail={hard.note} dots={hard.dots} proposed />
        <Cue icon="tools" label="Tools" title={`${plan.tools.length} tools`} detail={`${plan.tools.slice(0, 3).join(", ")} and ${Math.max(0, plan.tools.length - 3)} more.`} href="#tools" />
        <Cue icon="permit" label="Permit" title={plan.permits[0]?.title ?? "Check locally"} detail={plan.permits[0]?.detail ?? "Ask your building department."} />
      </div>

      <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_468px] xl:gap-12">
        <div className="min-w-0 space-y-8">
          <section className="overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-sm">
            <div className="flex items-center justify-between px-5 pt-4">
              <div className="inline-flex rounded-full bg-sand p-1 text-[14px] font-semibold">
                {(["sketch", "preview", "photos"] as const).map((item) => (
                  <button key={item} type="button" onClick={() => setTab(item)} className={`min-h-11 rounded-full px-4 py-1.5 ${tab === item ? "bg-white shadow-sm" : "text-ink-soft"}`}>
                    {item === "sketch" ? "Sketch" : item === "preview" ? "3D preview" : "Photos"}
                  </button>
                ))}
              </div>
            </div>
            <div className="m-4 overflow-hidden rounded-2xl border border-line">
              {tab === "sketch" ? <DimensionSketch subject={subject} /> : null}
              {tab === "preview" ? <IsoPreview input={input} /> : null}
              {tab === "photos" ? (
                photo ? <UnsplashPhoto photo={photo} width={1400} height={900} className="aspect-[16/10] w-full object-cover" /> : <p className="p-6 text-sm text-ink-soft">No photo for this project type yet.</p>
              ) : null}
            </div>
            <p className="px-5 pb-4 text-[12.5px] text-ink-mute">Planning sketch, not a survey.</p>
          </section>

          <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm lg:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-[26px] font-bold">Adjust your project</h2>
              <Link href={workspaceHref(input)} className="text-[13px] font-semibold text-brick">Advanced</Link>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <NumberField label="Length" value={input.lengthFt} onChange={(lengthFt) => setInput({ ...input, lengthFt })} />
              <NumberField label="Width" value={input.widthFt} onChange={(widthFt) => setInput({ ...input, widthFt })} />
              <div>
                <div className="text-[14px] font-semibold">Finish level</div>
                <div className="mt-2.5 grid grid-cols-3 rounded-full bg-sand p-1 text-[14px] font-semibold">
                  {(["budget", "midrange", "premium"] as const).map((tier) => (
                    <button key={tier} type="button" onClick={() => setInput({ ...input, tier })} className={`min-h-11 rounded-full py-2 ${input.tier === tier ? "bg-white shadow-sm" : "text-ink-soft"}`}>
                      {tierLabel[tier]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[14px] font-semibold">Where is it?</div>
                <p className="mt-2.5 flex min-h-11 items-center justify-between rounded-full border border-line bg-paper px-4 py-2.5 text-[15px] font-medium">
                  {input.city && input.state ? `${input.city}, ${input.state}` : "National average"}
                  <span className="mono text-[12px] text-ink-mute">{estimate.regionLabel} · {estimate.multiplier}×</span>
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-display text-[34px] leading-tight font-extrabold">How the build goes</h2>
            <ol className="mt-6 space-y-3">
              {plan.steps.map((step, index) => (
                <li key={step.id} className="flex items-start gap-5 rounded-2xl border border-line bg-white p-5 shadow-sm lg:p-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink font-display text-[22px] font-bold text-white">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-[22px] font-bold">{step.title}</h3>
                    <p className="mt-1 max-w-[560px] text-[15.5px] leading-relaxed text-ink-soft">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="tools" className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm lg:p-7">
            <h2 className="font-display text-[26px] font-bold">Tools you’ll need</h2>
            <p className="mt-1 text-[14.5px] text-ink-soft">None of these are in the materials total.</p>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-[15px] font-medium md:grid-cols-3">
              {plan.tools.map((tool) => (
                <li key={tool} className="rounded-xl border border-line bg-paper px-3.5 py-3">{tool}</li>
              ))}
            </ul>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[1.75rem] border border-line bg-sand p-6">
              <h3 className="font-display text-[20px] font-bold">Check before you build</h3>
              <ul className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-ink-soft">
                {plan.permits.map((item) => (
                  <li key={item.id}><b className="text-ink">{item.title}.</b> {item.detail}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[1.75rem] border border-tape/50 bg-tape-soft p-6">
              <h3 className="font-display text-[20px] font-bold">Watch out</h3>
              <ul className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-ink-soft">
                {plan.watchouts.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </section>

          {paragraphs.length > 0 ? (
            <section className="max-w-3xl space-y-4 text-[17px] leading-7 text-ink-soft">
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

          <section className="grid gap-4 sm:grid-cols-3">
            <NextCard kicker="Got a quote?" href="/quote-checker" title="Check a contractor’s total against this list" />
            <NextCard kicker="Paying over time?" href="/tools/financing-calculator" title="Try the payment calculator" />
            <NextCard kicker="Want the math?" href="/methodology" title="How this list was counted" />
          </section>
        </div>

        <aside className="self-start lg:sticky lg:top-[88px]">
          <ShoppingList
            lines={estimate.lines}
            materialTotal={estimate.materialTotal}
            laborLow={estimate.laborLow}
            laborHigh={estimate.laborHigh}
            regionLabel={estimate.regionLabel}
            multiplier={estimate.multiplier}
            priceAsOf={PRICE_AS_OF}
            storageKey={slug || headline}
            onPrint={() => window.print()}
            onShare={() => setShareOpen(true)}
            onCsv={downloadCsv}
          />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between bg-night px-5 py-3 text-white lg:hidden">
        <div>
          <div className="text-[11px] tracking-wider text-white/60 uppercase">Materials total</div>
          <div className="mono font-display text-[26px] leading-none font-extrabold">{formatMoney(estimate.materialTotal)}</div>
        </div>
        <a href="#shopping-list" className="inline-flex min-h-11 items-center rounded-full bg-tape px-5 py-3 text-[15px] font-semibold text-ink">View list</a>
      </div>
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
  proposed,
  href,
}: {
  icon: string
  label: string
  title: string
  detail: string
  dots?: number
  proposed?: boolean
  href?: string
}) {
  return (
    <div className={`relative flex flex-col items-start gap-3 rounded-2xl border bg-white p-4 lg:flex-row lg:p-5 ${proposed ? "border-dashed border-tape" : "border-line"}`}>
      {proposed ? <span className="absolute -top-2.5 right-3 rounded-full bg-tape px-2 py-0.5 text-[10px] font-semibold tracking-wider text-ink uppercase">Proposed</span> : null}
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
        <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">
          {detail}{" "}
          {href ? <a href={href} className="font-medium text-brick underline underline-offset-2">See list</a> : null}
        </p>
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
