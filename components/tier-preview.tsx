"use client"

import { useMemo, useState } from "react"
import { tierLabel } from "@/data/projects"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney } from "@/lib/format"
import { formatInstalledRange } from "@/lib/labor"
import type { EstimateInput, Tier } from "@/lib/types"

const TIERS: Tier[] = ["budget", "midrange", "premium"]

export function TierPreview({ input }: { input: EstimateInput }) {
  const [open, setOpen] = useState(false)
  const compared = useMemo(
    () => TIERS.map((tier) => ({ tier, estimate: computeEstimate({ ...input, tier }) })),
    [input],
  )
  const byId = new Map<string, { name: string; totals: Record<Tier, number> }>()
  for (const { tier, estimate } of compared) {
    for (const line of estimate.lines) {
      const row = byId.get(line.id) ?? { name: line.name, totals: { budget: 0, midrange: 0, premium: 0 } }
      row.totals[tier] = line.lineTotal
      if (tier === input.tier) row.name = line.name
      byId.set(line.id, row)
    }
  }
  const changed = [...byId.values()].filter((row) => new Set(TIERS.map((tier) => row.totals[tier])).size > 1)

  return (
    <section className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm lg:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[26px] font-bold">Upgrade preview</h2>
        <button type="button" onClick={() => setOpen((value) => !value)} className="min-h-12 rounded-full border border-line px-4 py-2 text-[18px] font-semibold">
          {open ? "Hide" : "Compare tiers"}
        </button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {compared.map(({ tier, estimate }) => (
          <div key={tier} className={`rounded-2xl border px-4 py-3 ${tier === input.tier ? "border-brick bg-brick-soft" : "border-line"}`}>
            <div className="text-[12px] font-semibold tracking-[.08em] text-ink-mute uppercase">{tierLabel[tier]}{tier === input.tier ? " · this list" : ""}</div>
            <div className="mono mt-1 text-[22px] font-semibold">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</div>
            <div className="mt-1 text-[12px] text-ink-mute">Materials plus labor</div>
          </div>
        ))}
      </div>
      {open ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[14px]">
            <caption className="sr-only">Lines whose price changes by finish level</caption>
            <thead className="text-[12px] tracking-wide text-ink-mute uppercase">
              <tr>
                <th className="py-2 font-semibold">Line</th>
                {TIERS.map((tier) => <th key={tier} className="py-2 font-semibold">{tierLabel[tier]}</th>)}
              </tr>
            </thead>
            <tbody>
              {changed.map((row) => (
                <tr key={row.name} className="border-t border-line">
                  <td className="py-2 pr-3">{row.name}</td>
                  {TIERS.map((tier) => <td key={tier} className="mono py-2">{formatMoney(row.totals[tier])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {changed.length === 0 ? <p className="mt-2 text-sm text-ink-soft">These three tiers price this list the same.</p> : null}
        </div>
      ) : null}
    </section>
  )
}
