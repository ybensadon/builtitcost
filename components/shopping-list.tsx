"use client"

import { useState } from "react"
import { aisleFor } from "@/lib/aisle"
import { formatMoney } from "@/lib/format"
import { applyOwned } from "@/lib/owned-qty"
import { buyLabel, displayUnit, wasteSentence } from "@/lib/waste-copy"
import type { EstimateLine } from "@/lib/types"

export function ShoppingList({
  lines,
  laborLow,
  laborHigh,
  regionLabel,
  multiplier,
  priceAsOf,
  storageKey,
  groupBy,
  onGroupBy,
  owned,
  onOwned,
  showOwned,
  onToggleOwned,
  onPrint,
  onShare,
  onCsv,
}: {
  lines: EstimateLine[]
  laborLow: number
  laborHigh: number
  regionLabel: string
  multiplier: number
  priceAsOf: string
  storageKey: string
  groupBy: "category" | "aisle"
  onGroupBy: (value: "category" | "aisle") => void
  owned: Record<string, number>
  onOwned: (id: string, quantity: number) => void
  showOwned: boolean
  onToggleOwned: () => void
  onPrint: () => void
  onShare: () => void
  onCsv: () => void
}) {
  const [showWaste, setShowWaste] = useState(true)
  const adjusted = lines.map((line) => applyOwned(line, owned[line.id] ?? 0))
  const total = adjusted.reduce((sum, line) => sum + line.lineTotal, 0)
  const groups = new Map<string, { source: EstimateLine; line: EstimateLine }[]>()
  lines.forEach((source, index) => {
    const line = adjusted[index]
    const key = groupBy === "aisle" ? aisleFor(source) : source.category
    const list = groups.get(key) ?? []
    list.push({ source, line })
    groups.set(key, list)
  })

  return (
    <div id="shopping-list" data-list={storageKey} className="receipt mt-[9px] flex flex-col rounded-b-xl shadow-[0_2px_4px_rgba(35,26,20,.07),0_24px_48px_-18px_rgba(35,26,20,.35)] lg:max-h-[calc(100vh-112px)]">
      <div className="border-b border-dashed border-line px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[26px] leading-none font-extrabold">Shopping list</h2>
          <span className="mono text-[12px] text-ink-mute">{lines.length} items</span>
        </div>
        <div className="mt-4 inline-flex rounded-full bg-sand p-1 text-[16px] font-semibold">
          <button type="button" onClick={() => onGroupBy("category")} className={`min-h-12 rounded-full px-3.5 py-2 ${groupBy === "category" ? "bg-white shadow-sm" : "text-ink-soft"}`}>Build steps</button>
          <button type="button" onClick={() => onGroupBy("aisle")} className={`min-h-12 rounded-full px-3.5 py-2 ${groupBy === "aisle" ? "bg-white shadow-sm" : "text-ink-soft"}`}>Store aisles</button>
        </div>
        <Toggle on={showWaste} onClick={() => setShowWaste((value) => !value)} ariaLabel="Show the waste math on each line">Show waste</Toggle>
        <Toggle on={showOwned} onClick={onToggleOwned} ariaLabel="What I already own">Owned items</Toggle>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-2">
        {[...groups.entries()].map(([name, group]) => {
          const subtotal = group.reduce((sum, item) => sum + item.line.lineTotal, 0)
          return (
            <div key={name} className="py-3">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-[16px] font-bold">
                  <span className="h-4 w-1.5 rounded-sm bg-tape" />
                  {name}
                </h3>
                <span className="mono text-[13px] text-ink-mute">{formatMoney(subtotal)}</span>
              </div>
              <ul className="mt-1">
                {group.map(({ source, line }) => (
                  <li key={line.id} className="border-b border-line/70 py-2.5 last:border-0">
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-[14.5px] leading-snug font-medium">{line.name}</div>
                        {showWaste ? <p className="mt-0.5 text-[12px] leading-snug text-ink-soft">{wasteSentence(source)}</p> : null}
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="mono inline-block rounded bg-tape-soft px-1.5 py-0.5 text-[13.5px] leading-tight font-semibold whitespace-nowrap" title={line.unit === "lin ft" ? "Linear feet: measured along the run, not square feet." : undefined}>
                          {buyLabel(line)}
                        </div>
                        <div className="mono mt-0.5 text-[12.5px] text-ink-soft">{formatMoney(line.lineTotal)}</div>
                      </div>
                    </div>
                    {showOwned ? (
                      <label className="mt-2 flex items-center gap-2 text-[12.5px] text-ink-soft">
                        I already have
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={owned[line.id] ?? ""}
                          onChange={(event) => onOwned(line.id, Number(event.target.value))}
                          className="mono h-11 w-20 rounded-lg border border-line bg-white px-2"
                          aria-label={`Already have, ${line.name}`}
                        />
                        <span title={source.unit === "lin ft" ? "Linear feet: measured along the run, not square feet." : undefined}>{source.packages != null ? source.packageLabel : displayUnit(source.unit)}</span>
                      </label>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      <div className="rounded-b-xl border-t border-dashed border-line bg-white px-6 pt-4 pb-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[12px] font-semibold tracking-[.09em] text-ink-mute uppercase">Materials total</div>
            <div className="mono mt-1 font-display text-[40px] leading-none font-extrabold">{formatMoney(total)}</div>
          </div>
          <div className="text-right text-[12px] leading-snug text-ink-mute">
            {regionLabel} {multiplier}×
            <br />
            Price file {priceAsOf}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-sand px-4 py-3 text-[13.5px]">
          <span className="text-ink-soft">If you hire out the labor <span className="block text-[12px] text-ink-mute">Not included in the total</span></span>
          <span className="mono text-right text-[14px] font-semibold">{formatMoney(laborLow)}–{formatMoney(laborHigh)}</span>
        </div>
        <div className="mt-4 grid grid-cols-[1fr_auto_auto] gap-2 text-[16px] font-semibold">
          <button type="button" onClick={onPrint} className="min-h-[52px] rounded-full bg-brick py-3.5 text-white shadow-[inset_0_-3px_0_rgba(0,0,0,.2)]">Print list</button>
          <button type="button" onClick={onCsv} className="min-h-[52px] rounded-full border border-line px-4 py-3.5">CSV</button>
          <button type="button" onClick={onShare} className="min-h-[52px] rounded-full border border-line px-4 py-3.5">Link</button>
        </div>
      </div>
    </div>
  )
}

function Toggle({ on, onClick, children, ariaLabel }: { on: boolean; onClick: () => void; storageNote?: string; children: string; ariaLabel?: string }) {
  return (
    <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-2.5 text-[16px] text-ink-soft">
      <button type="button" role="switch" aria-checked={on} aria-label={ariaLabel} onClick={onClick} className={`relative h-5 w-9 shrink-0 rounded-full ${on ? "bg-sage" : "bg-line"}`}>
        <span className={`absolute top-0.5 size-4 rounded-full bg-white ${on ? "right-0.5" : "left-0.5"}`} />
      </button>
      {children}
    </label>
  )
}
