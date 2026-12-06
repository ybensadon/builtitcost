"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { CFPB_LINKS, financeOptions } from "@/data/planning-copy"
import { EXAMPLE_RATES, FINANCE_TERMS, FinanceInputError, amortize, laborMidpoint } from "@/lib/financing"
import { formatMoney } from "@/lib/format"

function moneyField(value: number | undefined): string {
  if (value == null || !Number.isFinite(value)) return ""
  const rounded = Math.round(value * 100) / 100
  return String(rounded)
}

export function FinancingCalculator({
  mode = "page",
  materialsSubtotal,
  laborLow,
  laborHigh,
  costHint,
}: {
  mode?: "page" | "compact"
  materialsSubtotal?: number
  laborLow?: number
  laborHigh?: number
  costHint?: string
}) {
  const laborMid = laborLow != null && laborHigh != null ? laborMidpoint(laborLow, laborHigh) : null
  const showLabor = laborMid != null && laborMid > 0
  const [costText, setCostText] = useState(moneyField(materialsSubtotal))
  const [addLabor, setAddLabor] = useState(false)
  const [downText, setDownText] = useState("0")
  const [downIsPercent, setDownIsPercent] = useState(false)
  const [aprText, setAprText] = useState("")
  const [term, setTerm] = useState<number>(60)

  const parsed = useMemo(() => {
    const base = costText.trim() === "" ? Number.NaN : Number(costText)
    const down = downText.trim() === "" ? 0 : Number(downText)
    const apr = aprText.trim() === "" ? Number.NaN : Number(aprText)
    const projectCost = Number.isFinite(base) ? base + (addLabor && laborMid ? laborMid : 0) : Number.NaN
    if (!Number.isFinite(projectCost) || projectCost < 0) {
      return { error: "Enter a project cost to see a payment.", result: null }
    }
    if (aprText.trim() === "") {
      return { error: "Enter an interest rate. Nothing is filled in for you.", result: null }
    }
    try {
      return {
        error: null,
        result: amortize({
          projectCost,
          downPayment: Number.isFinite(down) ? down : Number.NaN,
          downIsPercent,
          annualRatePercent: apr,
          termMonths: term,
        }),
      }
    } catch (error) {
      const message = error instanceof FinanceInputError ? error.message : "Check the numbers and try again."
      return { error: message, result: null }
    }
  }, [addLabor, aprText, costText, downIsPercent, downText, laborMid, term])

  const compact = mode === "compact"

  return (
    <section id="financing" className="plan-module min-w-0">
      <h2 className="text-2xl">Financing calculator</h2>
      <p className="mt-2 max-w-3xl text-base leading-7 text-muted-foreground">
        {compact
          ? "A fixed monthly payment from the cost, the down payment, the rate you type, and the term. This is arithmetic, not a loan offer."
          : "Estimate a fixed monthly payment from a project cost, a down payment, a rate you type, and a term. The rate starts blank on purpose."}
      </p>
      <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4" onSubmit={(event) => event.preventDefault()}>
          <label className="grid gap-1 text-base">
            <span className="font-medium">Project cost</span>
            <span className="text-sm leading-6 text-muted-foreground">
              {costHint ??
                (materialsSubtotal != null
                  ? "Starts as the material subtotal. Change it if you want a different amount."
                  : "The amount you want to plan. Materials, labor, or both — you decide what to include.")}
            </span>
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="text-muted-foreground">$</span>
              <input
                className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
                inputMode="decimal"
                type="number"
                min={0}
                step="0.01"
                value={costText}
                onChange={(event) => setCostText(event.target.value)}
              />
            </span>
          </label>
          {showLabor ? (
            <label className="flex items-start gap-3 text-base leading-6">
              <input
                className="mt-1 size-5 shrink-0"
                type="checkbox"
                checked={addLabor}
                onChange={(event) => setAddLabor(event.target.checked)}
              />
              <span>
                Add the midpoint of the labor range ({formatMoney(laborLow ?? 0)}–{formatMoney(laborHigh ?? 0)}, midpoint {formatMoney(laborMid ?? 0)}). Labor is not part of the material subtotal.
              </span>
            </label>
          ) : null}
          <fieldset className="grid min-w-0 gap-2">
            <legend className="text-base font-medium">Down payment</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!downIsPercent}
                className={`min-h-11 rounded-lg border px-3 text-base ${downIsPercent ? "border-border" : "border-primary bg-primary/10 font-medium"}`}
                onClick={() => setDownIsPercent(false)}
              >
                Dollars
              </button>
              <button
                type="button"
                aria-pressed={downIsPercent}
                className={`min-h-11 rounded-lg border px-3 text-base ${downIsPercent ? "border-primary bg-primary/10 font-medium" : "border-border"}`}
                onClick={() => setDownIsPercent(true)}
              >
                Percent
              </button>
            </div>
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="text-muted-foreground">{downIsPercent ? "%" : "$"}</span>
              <input
                className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
                inputMode="decimal"
                type="number"
                min={0}
                step={downIsPercent ? "0.1" : "1"}
                value={downText}
                onChange={(event) => setDownText(event.target.value)}
              />
            </span>
          </fieldset>
          <label className="grid gap-1 text-base">
            <span className="font-medium">Interest rate (APR)</span>
            <span className="text-sm leading-6 text-muted-foreground">
              Type the rate you want to try. Example buttons are examples only, not a market average or an offer.
            </span>
            <span className="flex min-w-0 items-center gap-2">
              <input
                className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
                inputMode="decimal"
                type="number"
                min={0}
                step="0.01"
                placeholder="Enter a rate"
                value={aprText}
                onChange={(event) => setAprText(event.target.value)}
              />
              <span aria-hidden className="text-muted-foreground">%</span>
            </span>
            <span className="mt-1 flex flex-wrap gap-2">
              {EXAMPLE_RATES.map((example) => (
                <button
                  key={example.id}
                  type="button"
                  className="min-h-11 rounded-lg border border-border px-3 text-base"
                  onClick={() => setAprText(String(example.rate))}
                >
                  {example.label}
                </button>
              ))}
            </span>
          </label>
          <label className="grid gap-1 text-base">
            <span className="font-medium">Term</span>
            <select
              className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
              value={term}
              onChange={(event) => setTerm(Number(event.target.value))}
            >
              {FINANCE_TERMS.map((months) => (
                <option key={months} value={months}>
                  {months} months ({months / 12} {months === 12 ? "year" : "years"})
                </option>
              ))}
            </select>
          </label>
        </form>
        <div className="min-w-0 rounded-2xl border border-border bg-card p-4">
          <h3 className="text-xl">Payment</h3>
          {parsed.result ? (
            <>
              {parsed.result.rateClamped ? (
                <p className="mt-3 text-base leading-7">APR is capped at 36% for this estimate.</p>
              ) : null}
              <dl className="mt-3 divide-y divide-border">
                <Result label="Amount financed" value={formatMoney(parsed.result.principal, 2)} detail={`Down payment ${formatMoney(parsed.result.downPayment, 2)} on ${formatMoney(parsed.result.projectCost, 2)}.`} />
                <Result label="Monthly payment" value={formatMoney(parsed.result.monthlyPayment, 2)} detail={`${term} fixed payments. Taxes, insurance, and fees are not included.`} />
                <Result label="Total interest" value={formatMoney(parsed.result.totalInterest, 2)} detail="Sum of the payments, minus the amount financed." />
                <Result label="Total paid" value={formatMoney(parsed.result.totalPaid, 2)} detail="Payments plus the down payment." />
              </dl>
            </>
          ) : (
            <p className="mt-3 text-base leading-7">{parsed.error}</p>
          )}
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            The formula uses the rate you enter divided by 12. A lender’s APR can include fees, so a disclosure APR is not always the rate to type. Rounded to the cent.
          </p>
        </div>
      </div>
      {compact ? (
        <p className="mt-4 max-w-3xl text-base leading-7">
          Personal loans, HELOCs, home equity loans, cash-out refinances, and credit cards spread a project differently. Secured options use the house as collateral.{" "}
          <a className="underline underline-offset-4" href={CFPB_LINKS[2].href} rel="noopener noreferrer">
            {CFPB_LINKS[2].label}
          </a>
          {" "}
          <Link className="underline underline-offset-4" href="/tools/financing-calculator">
            Open the full calculator
          </Link>
          .
        </p>
      ) : (
        <div className="mt-6 grid min-w-0 gap-3">
          <h3 className="text-xl">Ways people pay</h3>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">
            These are general descriptions, not a ranking and not an offer. Read the Consumer Financial Protection Bureau before you borrow against a house.
          </p>
          <ul className="grid min-w-0 gap-3">
            {financeOptions.map((option) => (
              <li key={option.title} className="min-w-0 rounded-xl border border-border bg-card px-4 py-3">
                <h4 className="text-lg">{option.title}</h4>
                <p className="mt-1 text-base leading-7">{option.text}</p>
              </li>
            ))}
          </ul>
          <ul className="grid gap-2 text-base leading-7">
            {CFPB_LINKS.map((link) => (
              <li key={link.href}>
                <a className="underline underline-offset-4" href={link.href} rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Result({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="grid gap-1 py-3">
      <dt className="text-base text-muted-foreground">{label}</dt>
      <dd className="font-display text-2xl leading-tight">{value}</dd>
      <p className="text-sm leading-6 text-muted-foreground">{detail}</p>
    </div>
  )
}
