"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { PRICE_AS_OF } from "@/data/prices"
import { tierLabel } from "@/data/projects"
import { PlanningFields } from "@/components/planning-fields"
import { PrintButton } from "@/components/print-button"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney, formatQty } from "@/lib/format"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import { appliedSize, isProjectType, placeById, planningInput, sizeProfile } from "@/lib/planning"
import { parseQuoteSize, quoteCheck, type QuoteScope } from "@/lib/quote-check"
import { regionById } from "@/lib/regions"
import { siteUrl } from "@/lib/site"
import type { ProjectType, Tier } from "@/lib/types"

const fieldClass =
  "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base text-foreground"

export function QuoteChecker({ initialType = "kitchen" }: { initialType?: string }) {
  const start = isProjectType(initialType) ? initialType : "kitchen"
  const [type, setType] = useState<ProjectType>(start)
  const [sizeText, setSizeText] = useState(String(sizeProfile(start).typical))
  const [placeId, setPlaceId] = useState("national")
  const [tier, setTier] = useState<Tier>("midrange")
  const [quoteText, setQuoteText] = useState("")
  const [scope, setScope] = useState<QuoteScope>("unspecified")

  const parsedSize = parseQuoteSize(sizeText)
  const sizeReady = parsedSize != null
  const size = sizeReady ? appliedSize(type, parsedSize) : 0
  const input = useMemo(() => planningInput({ type, size: sizeReady ? size : sizeProfile(type).typical, placeId, tier }), [type, size, sizeReady, placeId, tier])
  const estimate = useMemo(() => computeEstimate(input), [input])
  const place = placeById(placeId)
  const region = regionById(place.regionId)
  const profile = sizeProfile(type)
  const quote = Number(quoteText)
  const hasQuote = quoteText.trim() !== "" && Number.isFinite(quote) && quote >= 0
  const check = hasQuote && sizeReady
    ? quoteCheck(quote, estimate.materialTotal, estimate.laborLow, estimate.laborHigh, scope)
    : null
  const where = place.city ? place.label : region.label

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form className="no-print grid min-w-0 content-start gap-4 rounded-2xl border border-border bg-card p-4" onSubmit={(event) => event.preventDefault()}>
        <PlanningFields
          type={type}
          onType={(next) => {
            setType(next)
            setSizeText(String(sizeProfile(next).typical))
          }}
          sizeText={sizeText}
          onSize={setSizeText}
          placeId={placeId}
          onPlace={setPlaceId}
          tier={tier}
          onTier={setTier}
        />
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Quoted total</span>
          <input
            className={fieldClass}
            inputMode="decimal"
            value={quoteText}
            placeholder="Amount on the quote"
            onChange={(event) => setQuoteText(event.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">What the quote includes</span>
          <select className={fieldClass} value={scope} onChange={(event) => setScope(event.target.value as QuoteScope)}>
            <option value="unspecified">Not specified</option>
            <option value="both">Materials and labor</option>
            <option value="materials">Materials only</option>
            <option value="labor">Labor only</option>
          </select>
        </label>
      </form>

      <div id="quote-result" className="min-w-0 rounded-2xl border border-border bg-card p-4" aria-live="polite">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs tracking-wide text-muted-foreground uppercase">Planning check</p>
            <p className="font-display text-xl">
              {sizeReady ? `${formatQty(size)} ${profile.unit}` : "Enter a size"} · {tierLabel[tier]} · {where}
            </p>
          </div>
          <PrintButton />
        </div>
        {sizeReady ? (
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#2c241e] px-3 py-3 text-white">
            <dt className="text-xs tracking-wide text-[#f3eee4] uppercase">Installed total</dt>
            <dd className="mt-1 font-display text-2xl">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</dd>
            <p className="mt-1 text-xs leading-5 text-[#f3eee4]">{installedCaption(type)}.</p>
          </div>
          <div className="rounded-xl border border-border bg-[#f8f4ec] px-3 py-3">
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">Materials</dt>
            <dd className="mt-1 font-display text-2xl">{formatMoney(estimate.materialTotal)}</dd>
          </div>
          <div className="rounded-xl border border-border bg-[#f8f4ec] px-3 py-3">
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">Labor range</dt>
            <dd className="mt-1 font-display text-2xl">
              {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}
            </dd>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Per {estimate.laborBasis}.</p>
          </div>
        </dl>
        ) : (
          <p className="mt-4 text-base leading-7 text-muted-foreground">Enter a size to see the planning check.</p>
        )}
        {sizeReady && check ? (
          <div className="mt-4">
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              {check.status === "below" ? "Below" : check.status === "above" ? "Above" : "Within"}{" "}
              {check.band === "materials" ? "the materials subtotal" : check.band === "labor" ? "the labor range" : "the planning range"}
            </p>
            <p className="mt-2 text-base leading-7">{verdict(check.status, check.band)}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{bandNote(check.band, check.low, check.high)}</p>
            {check.band === "installed" && quote < estimate.materialTotal ? (
              <p className="mt-2 text-sm leading-6">
                The quote is also below the materials subtotal of {formatMoney(estimate.materialTotal)}, so it may be leaving out part of this list.
              </p>
            ) : null}
          </div>
        ) : sizeReady ? (
          <p className="mt-4 text-base leading-7 text-muted-foreground">Enter the quoted total to see where it falls.</p>
        ) : null}
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Price file {PRICE_AS_OF}. {region.label} multiplier {region.multiplier}×.{" "}
          <Link href="/methodology" className="underline underline-offset-4 hover:underline">
            How we estimate
          </Link>
          . This is a planning check, not an appraisal.
        </p>
        <p className="print-only mt-3 text-sm">Page: {siteUrl()}/quote-checker</p>
      </div>
    </div>
  )
}

function verdict(status: "below" | "within" | "above", band: "installed" | "materials" | "labor"): string {
  const what =
    band === "materials"
      ? "the materials subtotal"
      : band === "labor"
        ? "the labor range"
        : "the planning range, which is the materials subtotal plus the labor range"
  if (status === "below") {
    return `This quote sits below ${what}. A lower number often means a thinner scope, not a better price on the same list. This is a planning check, not an appraisal.`
  }
  if (status === "above") {
    return `This quote sits above ${what}. A higher number can be a fuller scope, site conditions, or local pricing the regional multiplier does not capture. This is a planning check, not an appraisal.`
  }
  return `This quote sits within ${what} for this size, city, and finish. That only means it lands on the same planning band as the price file. It is not an appraisal and it is not a statement that the quote is fair.`
}

function bandNote(band: "installed" | "materials" | "labor", low: number, high: number): string {
  if (band === "materials") {
    return "This check compares the quote with the materials subtotal only. The labor range stays beside it and is not part of the comparison."
  }
  if (band === "labor") {
    return `This check compares the quote with the labor range only (${formatMoney(low)}–${formatMoney(high)}). The materials subtotal stays separate.`
  }
  const same = Math.abs(low - high) < 0.005
  const range = same ? formatMoney(low) : `${formatMoney(low)}–${formatMoney(high)}`
  return `For this check, the planning range is ${range}. It adds the labor range to the materials subtotal so a combined quote has a band to sit against. Labor is still not inside the materials subtotal.`
}
