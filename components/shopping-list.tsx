"use client"

import { useEffect, useState } from "react"
import { formatMoney } from "@/lib/format"
import { buyLabel, displayUnit, wasteSentence } from "@/lib/waste-copy"
import type { EstimateLine } from "@/lib/types"

export function ShoppingList({
  lines,
  materialTotal,
  laborLow,
  laborHigh,
  regionLabel,
  multiplier,
  priceAsOf,
  storageKey,
  onPrint,
  onShare,
  onCsv,
}: {
  lines: EstimateLine[]
  materialTotal: number
  laborLow: number
  laborHigh: number
  regionLabel: string
  multiplier: number
  priceAsOf: string
  storageKey: string
  onPrint: () => void
  onShare: () => void
  onCsv: () => void
}) {
  const [showWaste, setShowWaste] = useState(true)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`builditcost.checks.${storageKey}`)
      if (raw) setChecked(JSON.parse(raw) as Record<string, boolean>)
    } catch {
      setChecked({})
    }
  }, [storageKey])

  function toggle(id: string) {
    setChecked((current) => {
      const next = { ...current, [id]: !current[id] }
      localStorage.setItem(`builditcost.checks.${storageKey}`, JSON.stringify(next))
      return next
    })
  }

  const groups = new Map<string, EstimateLine[]>()
  for (const line of lines) {
    const list = groups.get(line.category) ?? []
    list.push(line)
    groups.set(line.category, list)
  }

  return (
    <div id="shopping-list" className="receipt mt-[9px] flex flex-col rounded-b-xl shadow-[0_2px_4px_rgba(35,26,20,.07),0_24px_48px_-18px_rgba(35,26,20,.35)] lg:max-h-[calc(100vh-112px)]">
      <div className="border-b border-dashed border-line px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[26px] leading-none font-extrabold">Shopping list</h2>
          <span className="mono text-[12px] text-ink-mute">{lines.length} items</span>
        </div>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2.5 text-[13.5px] text-ink-soft">
          <button
            type="button"
            role="switch"
            aria-checked={showWaste}
            onClick={() => setShowWaste((value) => !value)}
            className={`relative h-5 w-9 shrink-0 rounded-full ${showWaste ? "bg-sage" : "bg-line"}`}
          >
            <span className={`absolute top-0.5 size-4 rounded-full bg-white ${showWaste ? "right-0.5" : "left-0.5"}`} />
          </button>
          Show the waste math on each line
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-2">
        {[...groups.entries()].map(([name, group]) => {
          const subtotal = group.reduce((sum, line) => sum + line.lineTotal, 0)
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
                {group.map((line) => (
                  <li key={line.id} className="flex items-start gap-3 border-b border-line/70 py-2.5 last:border-0">
                    <button
                      type="button"
                      aria-pressed={Boolean(checked[line.id])}
                      onClick={() => toggle(line.id)}
                      className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 ${checked[line.id] ? "border-sage bg-sage text-white" : "border-line bg-white"}`}
                    >
                      {checked[line.id] ? (
                        <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="M5 12l5 5 9-10" /></svg>
                      ) : null}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className={`text-[14.5px] leading-snug font-medium ${checked[line.id] ? "text-ink-mute line-through" : ""}`}>{line.name}</div>
                      {showWaste ? <p className="mt-0.5 text-[12px] leading-snug text-ink-soft">{wasteSentence(line)}</p> : null}
                      <p className="mt-0.5 text-[12px] leading-snug text-ink-mute">{line.notes}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="mono inline-block rounded bg-tape-soft px-1.5 py-0.5 text-[13.5px] leading-tight font-semibold" title={line.unit === "lin ft" ? "Linear feet: measured along the run, not square feet." : undefined}>
                        {buyLabel(line)}
                      </div>
                      <div className="mono mt-0.5 text-[12.5px] text-ink-soft">{formatMoney(line.lineTotal)}</div>
                    </div>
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
            <div className="mono mt-1 font-display text-[40px] leading-none font-extrabold">{formatMoney(materialTotal)}</div>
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
        <div className="mt-4 grid grid-cols-[1fr_auto_auto] gap-2 text-[14px] font-semibold">
          <button type="button" onClick={onPrint} className="min-h-11 rounded-full bg-brick py-3 text-white shadow-[inset_0_-3px_0_rgba(0,0,0,.2)]">Print shopping list</button>
          <button type="button" onClick={onCsv} className="min-h-11 rounded-full border border-line px-4 py-3">CSV</button>
          <button type="button" onClick={onShare} className="min-h-11 rounded-full border border-line px-4 py-3">Link</button>
        </div>
        <p className="sr-only">Quantities use {displayUnit("lin ft")} where the price file says lin ft.</p>
      </div>
    </div>
  )
}
