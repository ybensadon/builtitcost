"use client"

import { useMemo, useState } from "react"
import type { ToolDef } from "@/data/resources/types"
import { runTool, TOOL_INPUT_MAX, type ToolInputs } from "@/lib/calculators"

export function ToolCalculator({ tool }: { tool: ToolDef }) {
  const [values, setValues] = useState<ToolInputs>(tool.defaults)
  const result = useMemo(() => runTool(tool.kind, values), [tool.kind, values])
  const fields = tool.fields.filter((field) => !field.showWhen || values[field.showWhen.id] === field.showWhen.value)

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form className="grid gap-4 rounded-2xl border border-border bg-card p-4" onSubmit={(event) => event.preventDefault()}>
        {fields.map((field) => (
          <label key={field.id} className="grid gap-1 text-base">
            <span className="font-medium">
              {field.label}
              {field.unit ? <span className="font-normal text-muted-foreground"> ({field.unit})</span> : null}
            </span>
            {field.type === "select" ? (
              <select
                className="min-h-11 rounded-lg border border-input bg-background px-3"
                value={String(values[field.id] ?? "")}
                onChange={(event) => setValues((current) => ({ ...current, [field.id]: event.target.value }))}
              >
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === "text" ? (
              <input
                className="min-h-11 rounded-lg border border-input bg-background px-3"
                inputMode="numeric"
                type="text"
                autoComplete="postal-code"
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                value={String(values[field.id] ?? "")}
                onChange={(event) => setValues((current) => ({ ...current, [field.id]: event.target.value }))}
              />
            ) : (
              <input
                className="min-h-11 rounded-lg border border-input bg-background px-3"
                inputMode="decimal"
                type="number"
                min={field.min}
                max={field.max ?? TOOL_INPUT_MAX}
                step={field.step ?? 1}
                value={values[field.id] === "" ? "" : String(values[field.id] ?? "")}
                onChange={(event) => {
                  const raw = event.target.value
                  if (raw === "") {
                    setValues((current) => ({ ...current, [field.id]: "" }))
                    return
                  }
                  const next = Number(raw)
                  const cap = field.max ?? TOOL_INPUT_MAX
                  setValues((current) => ({ ...current, [field.id]: Number.isFinite(next) ? Math.min(next, cap) : raw }))
                }}
              />
            )}
          </label>
        ))}
      </form>
      <div className="rounded-2xl border border-border bg-card p-4">
        <h2 className="text-2xl">Result</h2>
        {result.prompt ? (
          <p className="mt-3 text-base leading-7 text-muted-foreground">{result.prompt}</p>
        ) : (
          <>
            {result.note ? <p className="mt-2 text-base leading-7 text-muted-foreground">{result.note}</p> : null}
            <dl className="mt-3 divide-y divide-border">
              {result.rows.map((row) => (
                <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:items-baseline">
                  <dt className="text-base">{row.label}</dt>
                  <dd className="text-base font-medium sm:text-right">
                    {row.value}
                    {row.detail ? <span className="mt-0.5 block font-normal text-muted-foreground sm:max-w-xs">{row.detail}</span> : null}
                  </dd>
                </div>
              ))}
            </dl>
            {result.tables?.map((table) => (
              <div key={table.caption} className="mt-4 max-w-full min-w-0 overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <caption className="px-3 pt-3 text-left text-base font-medium">{table.caption}</caption>
                  <thead className="bg-muted/70 text-xs tracking-wide text-muted-foreground uppercase">
                    <tr>
                      {table.headers.map((header) => (
                        <th key={header} className="px-3 py-2 font-medium">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, index) => (
                      <tr key={`${row[0]}-${index}`} className="border-t border-border">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
            <h3 className="mt-4 text-xl">With these numbers</h3>
            <ol className="mt-2 grid list-decimal gap-2 pl-5 text-base leading-7">
              {result.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  )
}
