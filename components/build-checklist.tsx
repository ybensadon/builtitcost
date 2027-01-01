"use client"

import { useEffect, useState } from "react"
import { linesByStep, type StepRef } from "@/lib/step-lines"
import { buyLabel } from "@/lib/waste-copy"
import type { EstimateLine } from "@/lib/types"

export function BuildChecklist({
  steps,
  lines,
  storageKey,
}: {
  steps: StepRef[]
  lines: EstimateLine[]
  storageKey: string
}) {
  const grouped = linesByStep(steps, lines)
  const [done, setDone] = useState<Record<string, boolean>>({})
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`builditcost.steps.${storageKey}`)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore device-only checklist ticks after mount
      if (raw) setDone(JSON.parse(raw) as Record<string, boolean>)
    } catch {
      setDone({})
    }
  }, [storageKey])

  function toggle(id: string) {
    setDone((current) => {
      const next = { ...current, [id]: !current[id] }
      localStorage.setItem(`builditcost.steps.${storageKey}`, JSON.stringify(next))
      return next
    })
  }

  return (
    <section id="checklist">
      <h2 className="font-display text-[34px] leading-tight font-extrabold">Build checklist</h2>
      <p className="mt-1 text-[14px] text-ink-mute">Ticks stay on this device. They are included when you print.</p>
      <ol className="mt-6 space-y-3">
        {steps.map((step, index) => {
          const used = grouped.get(step.id) ?? []
          return (
            <li key={step.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm lg:p-6">
              <div className="flex items-start gap-4">
                <label className="mt-1 inline-flex min-h-11 min-w-11 items-center justify-center">
                  <input
                    type="checkbox"
                    checked={Boolean(done[step.id])}
                    onChange={() => toggle(step.id)}
                    className="size-5 accent-sage"
                    aria-label={`Done: ${step.title}`}
                  />
                </label>
                <div>
                  <h3 className="font-display text-[22px] font-bold">{index + 1}. {step.title}</h3>
                  <p className="mt-1 max-w-[560px] text-[15.5px] leading-relaxed text-ink-soft">{step.detail}</p>
                  {used.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {used.map((line) => (
                        <li key={line.id} className="rounded-full bg-sand px-3 py-1.5 text-[12.5px] font-medium">
                          {line.name.split(",")[0]} · {buyLabel(line)}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
