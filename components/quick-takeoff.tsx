"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { PRICE_AS_OF } from "@/data/prices"
import { tierLabel } from "@/data/projects"
import { PlanningFields } from "@/components/planning-fields"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney, formatQty } from "@/lib/format"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import { appliedSize, placeById, planningInput, sizeProfile, workspaceHref } from "@/lib/planning"
import { regionById } from "@/lib/regions"
import type { ProjectType, Tier } from "@/lib/types"

export function QuickTakeoff() {
  const [type, setType] = useState<ProjectType>("kitchen")
  const [sizeText, setSizeText] = useState(String(sizeProfile("kitchen").typical))
  const [placeId, setPlaceId] = useState("national")
  const [tier, setTier] = useState<Tier>("midrange")

  const parsed = Number(sizeText)
  const size = appliedSize(type, parsed)
  const input = useMemo(() => planningInput({ type, size, placeId, tier }), [type, size, placeId, tier])
  const estimate = useMemo(() => computeEstimate(input), [input])
  const place = placeById(placeId)
  const region = regionById(place.regionId)
  const profile = sizeProfile(type)
  const lines = [...estimate.lines].filter((line) => line.lineTotal > 0).sort((a, b) => b.lineTotal - a.lineTotal).slice(0, 5)
  const where = place.city ? place.label : region.label

  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-xl bg-[#2c241e] px-4 py-3 text-white">
        <div className="min-w-0">
          <p className="text-xs tracking-wide text-[#f3eee4] uppercase">Quick estimate</p>
          <p className="font-display text-xl">
            {formatQty(size)} {profile.unit} {tierLabel[tier].toLowerCase()}
          </p>
        </div>
        <p className="text-right">
          <span className="block font-display text-2xl">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</span>
          <span className="text-xs text-[#f3eee4]">installed total</span>
        </p>
      </div>
      <div className="mt-4">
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
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">Updates as you type · installed total {formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</p>
      <ul className="mt-2 divide-y divide-border text-sm" aria-live="polite">
        {lines.map((line) => (
          <li key={line.id} className="flex items-baseline justify-between gap-3 py-2">
            <span className="min-w-0">
              {line.name}
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {line.packages && line.packageLabel
                  ? `${formatQty(line.packages)} ${line.packageLabel}`
                  : `${formatQty(line.billedQuantity)} ${line.unit}`}
              </span>
            </span>
            <span className="shrink-0">{formatMoney(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-6">
        <span className="font-medium">Labor range:</span> {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}
        <span className="mt-0.5 block text-xs text-muted-foreground">Per {estimate.laborBasis}. Included in the installed total. {installedCaption(type)}.</span>
      </p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {where}
        {region.multiplier === 1 ? "" : ` · ${region.multiplier}×`}
        {" · "}
        Price file {PRICE_AS_OF}
        {" · "}
        {sizedAs(type, input, size, profile.unit)}
      </p>
      <Link
        href={workspaceHref(input)}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary px-4 py-2 text-[18px] font-medium text-primary-foreground sm:w-auto"
      >
        Materials list →
      </Link>
    </div>
  )
}

function sizedAs(type: ProjectType, input: { lengthFt: number; widthFt: number }, size: number, unit: string): string {
  if (type === "gutters") return `${formatQty(size)} linear ft of gutter`
  if (type === "windows" || type === "vanity") return `${formatQty(size)} ${unit}`
  if (unit === "lin ft") return `${formatQty(input.lengthFt)} linear ft`
  return `${input.lengthFt}×${input.widthFt} ft`
}
