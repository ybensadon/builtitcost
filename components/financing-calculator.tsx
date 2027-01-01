"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { CFPB_LINKS, financeOptions } from "@/data/planning-copy"
import { EXAMPLE_RATES, FINANCE_TERMS, FinanceInputError, amortize, constructionInterest, costWithContingency, laborMidpoint } from "@/lib/financing"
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
  const [calcMode, setCalcMode] = useState<"payment" | "construction">("payment")
  const [feeText, setFeeText] = useState("")
  const [contingencyText, setContingencyText] = useState("")
  const [buildMonths, setBuildMonths] = useState(6)
  const [drawMode, setDrawMode] = useState<"even" | "custom">("even")
  const [drawText, setDrawText] = useState<string[]>(Array.from({ length: 6 }, () => ""))
  const [afterTermText, setAfterTermText] = useState("")
  const [afterRateText, setAfterRateText] = useState("")

  const parsed = useMemo(() => {
    const base = costText.trim() === "" ? Number.NaN : Number(costText)
    const down = downText.trim() === "" ? 0 : Number(downText)
    const apr = aprText.trim() === "" ? Number.NaN : Number(aprText)
    const contingency = contingencyText.trim() === "" ? 0 : Number(contingencyText)
    const fee = feeText.trim() === "" ? 0 : Number(feeText)
    let projectCost = Number.isFinite(base) ? base + (addLabor && laborMid ? laborMid : 0) : Number.NaN
    if (Number.isFinite(projectCost) && contingencyText.trim() !== "") {
      try {
        projectCost = costWithContingency(projectCost, contingency)
      } catch (error) {
        const message = error instanceof FinanceInputError ? error.message : "Check the contingency and try again."
        return { error: message, result: null }
      }
    }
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
          upfrontFeePercent: feeText.trim() === "" ? undefined : fee,
        }),
      }
    } catch (error) {
      const message = error instanceof FinanceInputError ? error.message : "Check the numbers and try again."
      return { error: message, result: null }
    }
  }, [addLabor, aprText, contingencyText, costText, downIsPercent, downText, feeText, laborMid, term])

  const construction = useMemo(() => {
    if (calcMode !== "construction") return null
    const loan = costText.trim() === "" ? Number.NaN : Number(costText)
    const apr = aprText.trim() === "" ? Number.NaN : Number(aprText)
    if (!Number.isFinite(loan) || loan < 0) return { error: "Enter a loan amount to see the interest.", result: null, converted: null }
    if (aprText.trim() === "") return { error: "Enter an interest rate. Nothing is filled in for you.", result: null, converted: null }
    const percents = drawMode === "custom" ? drawText.slice(0, buildMonths).map((value) => (value.trim() === "" ? Number.NaN : Number(value))) : undefined
    try {
      const result = constructionInterest({
        loanAmount: loan,
        buildMonths,
        annualRatePercent: apr,
        drawPercents: percents,
      })
      let converted: ReturnType<typeof amortize> | null = null
      if (afterTermText.trim() !== "" && afterRateText.trim() !== "") {
        converted = amortize({
          projectCost: loan,
          downPayment: 0,
          downIsPercent: false,
          annualRatePercent: Number(afterRateText),
          termMonths: Number(afterTermText),
        })
      }
      return { error: null, result, converted }
    } catch (error) {
      const message = error instanceof FinanceInputError ? error.message : "Check the numbers and try again."
      return { error: message, result: null, converted: null }
    }
  }, [afterRateText, afterTermText, aprText, buildMonths, calcMode, costText, drawMode, drawText])

  const compact = mode === "compact"

  return (
    <section id="financing" className="plan-module min-w-0">
      <h2 className="text-2xl">Financing calculator</h2>
      {compact ? null : (
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Calculator mode">
          {([
            ["payment", "Loan payment"],
            ["construction", "Construction loan"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={calcMode === id}
              className={`min-h-12 rounded-lg border px-3 py-2 text-[18px] ${calcMode === id ? "border-primary bg-primary/10 font-medium" : "border-border"}`}
              onClick={() => setCalcMode(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <p className="mt-2 max-w-3xl text-base leading-7 text-muted-foreground">
        {compact
          ? "A fixed monthly payment from the cost, the down payment, the rate you type, and the term. This is arithmetic, not a loan offer."
          : "Estimate a fixed monthly payment from a project cost, a down payment, a rate you type, and a term. The rate starts blank on purpose."}
      </p>
      <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4" onSubmit={(event) => event.preventDefault()}>
          <label className="grid gap-1 text-base">
            <span className="font-medium">{!compact && calcMode === "construction" ? "Total loan amount" : "Project cost"}</span>
            <span className="text-sm leading-6 text-muted-foreground">
              {costHint ??
                (materialsSubtotal != null
                  ? "Project cost starts as the mid-range installed estimate, materials plus labor. Change it if you want a different amount."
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
          {!compact && calcMode === "payment" ? (
            <label className="grid gap-1 text-base">
              <span className="font-medium">Contingency % you want to borrow for</span>
              <span className="text-sm leading-6 text-muted-foreground">Optional. Blank means zero. The loan amount is the project cost times one plus this percent.</span>
              <input
                className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
                inputMode="decimal"
                type="number"
                min={0}
                step="0.1"
                placeholder="Blank = 0"
                value={contingencyText}
                onChange={(event) => setContingencyText(event.target.value)}
              />
            </label>
          ) : null}
          {showLabor && (compact || calcMode === "payment") ? (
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
          {compact || calcMode === "payment" ? (
          <fieldset className="grid min-w-0 gap-2">
            <legend className="text-base font-medium">Down payment</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!downIsPercent}
                className={`min-h-12 rounded-lg border px-3 py-2 text-[18px] ${downIsPercent ? "border-border" : "border-primary bg-primary/10 font-medium"}`}
                onClick={() => setDownIsPercent(false)}
              >
                Dollars
              </button>
              <button
                type="button"
                aria-pressed={downIsPercent}
                className={`min-h-12 rounded-lg border px-3 py-2 text-[18px] ${downIsPercent ? "border-primary bg-primary/10 font-medium" : "border-border"}`}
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
          ) : null}
          {!compact && calcMode === "payment" ? (
            <label className="grid gap-1 text-base">
              <span className="font-medium">Upfront fee (% of loan, optional)</span>
              <span className="text-sm leading-6 text-muted-foreground">Blank means none. A lender’s disclosed APR may already include fees; do not enter the same fee twice.</span>
              <input
                className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
                inputMode="decimal"
                type="number"
                min={0}
                max={100}
                step="0.1"
                placeholder="Blank = none"
                value={feeText}
                onChange={(event) => setFeeText(event.target.value)}
              />
            </label>
          ) : null}
          {!compact && calcMode === "construction" ? (
            <>
              <label className="grid gap-1 text-base">
                <span className="font-medium">Build length</span>
                <span className="text-sm leading-6 text-muted-foreground">1 to 24 months. Each month’s draw is taken at the start of that month and earns interest that month.</span>
                <input
                  className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base"
                  inputMode="numeric"
                  type="number"
                  min={1}
                  max={24}
                  step={1}
                  value={buildMonths}
                  onChange={(event) => {
                    const next = Math.min(24, Math.max(1, Number(event.target.value) || 1))
                    setBuildMonths(next)
                    setDrawText((current) => Array.from({ length: next }, (_, index) => current[index] ?? ""))
                  }}
                />
              </label>
              <fieldset className="grid min-w-0 gap-2">
                <legend className="text-base font-medium">Draw schedule</legend>
                <div className="flex flex-wrap gap-2">
                  <button type="button" aria-pressed={drawMode === "even"} className={`min-h-12 rounded-lg border px-3 py-2 text-[18px] ${drawMode === "even" ? "border-primary bg-primary/10 font-medium" : "border-border"}`} onClick={() => setDrawMode("even")}>Even draws</button>
                  <button type="button" aria-pressed={drawMode === "custom"} aria-label="I’ll enter the % drawn each month" className={`min-h-12 rounded-lg border px-3 py-2 text-[18px] ${drawMode === "custom" ? "border-primary bg-primary/10 font-medium" : "border-border"}`} onClick={() => setDrawMode("custom")}>Enter draws</button>
                </div>
                {drawMode === "custom" ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {drawText.slice(0, buildMonths).map((value, index) => (
                      <label key={index} className="grid gap-1 text-sm">
                        <span>Month {index + 1} (%)</span>
                        <input
                          className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
                          inputMode="decimal"
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          value={value}
                          onChange={(event) => setDrawText((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
                        />
                      </label>
                    ))}
                  </div>
                ) : null}
              </fieldset>
              <label className="grid gap-1 text-base">
                <span className="font-medium">After the build, term of the regular loan (months)</span>
                <span className="text-sm leading-6 text-muted-foreground">Optional. Blank skips the regular payment.</span>
                <input className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base" inputMode="numeric" type="number" min={1} step={1} placeholder="Blank = skip" value={afterTermText} onChange={(event) => setAfterTermText(event.target.value)} />
              </label>
              <label className="grid gap-1 text-base">
                <span className="font-medium">Rate after the build (APR)</span>
                <span className="text-sm leading-6 text-muted-foreground">Type it. Nothing is assumed, including the construction rate above.</span>
                <input className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-base" inputMode="decimal" type="number" min={0} step="0.01" placeholder="Enter a rate" value={afterRateText} onChange={(event) => setAfterRateText(event.target.value)} />
              </label>
            </>
          ) : null}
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
                  className="min-h-12 rounded-lg border border-border px-3 py-2 text-[18px]"
                  onClick={() => setAprText(String(example.rate))}
                >
                  {example.label}
                </button>
              ))}
            </span>
          </label>
          {compact || calcMode === "payment" ? (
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
          ) : null}
        </form>
        <div className="min-w-0 rounded-2xl border border-border bg-card p-4">
          <h3 className="text-xl">{!compact && calcMode === "construction" ? "Construction interest" : "Payment"}</h3>
          {!compact && calcMode === "construction" ? (
            construction?.result ? (
              <>
                <div className="mt-3 max-w-full overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="pb-2 text-left text-sm text-muted-foreground">Interest-only on the amount drawn through each month. The balance does not shrink during the build.</caption>
                    <thead>
                      <tr>
                        <th className="py-2 pr-3 font-medium">Month</th>
                        <th className="py-2 pr-3 font-medium">Drawn to date</th>
                        <th className="py-2 font-medium">Interest due</th>
                      </tr>
                    </thead>
                    <tbody>
                      {construction.result.months.map((row) => (
                        <tr key={row.month} className="border-t border-border">
                          <td className="py-2 pr-3">{row.month}</td>
                          <td className="py-2 pr-3">{formatMoney(row.drawnToDate, 2)}</td>
                          <td className="py-2">{formatMoney(row.interest, 2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <dl className="mt-3 divide-y divide-border">
                  <Result label="Total interest during construction" value={formatMoney(construction.result.totalInterest, 2)} detail="Sum of the monthly interest rows." />
                  <Result label="Largest monthly interest" value={formatMoney(construction.result.largestInterest, 2)} detail="The last build month, when the full amount has been drawn." />
                  {construction.converted ? (
                    <Result label="Regular payment after the build" value={formatMoney(construction.converted.monthlyPayment, 2)} detail={`${afterTermText} months at the rate you typed for the permanent loan.`} />
                  ) : null}
                </dl>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Real construction loans can charge fees, inspection costs, a minimum rate, or a variable rate. Draw timing is set by your lender. This table shows the arithmetic for the schedule you enter. For how lenders disclose multiple-advance construction loans, see{" "}
                  <a className="underline underline-offset-4" href="https://www.consumerfinance.gov/rules-policy/regulations/1026/d/" rel="noopener noreferrer">Regulation Z, Appendix D (CFPB)</a>.
                </p>
              </>
            ) : (
              <p className="mt-3 text-base leading-7">{construction?.error}</p>
            )
          ) : parsed.result ? (
            <>
              {parsed.result.rateClamped ? (
                <p className="mt-3 text-base leading-7">APR is capped at 36% for this estimate.</p>
              ) : null}
              <dl className="mt-3 divide-y divide-border">
                <Result label="Amount financed" value={formatMoney(parsed.result.principal, 2)} detail={`Down payment ${formatMoney(parsed.result.downPayment, 2)} on ${formatMoney(parsed.result.projectCost, 2)}.`} />
                <Result label="Monthly payment" value={formatMoney(parsed.result.monthlyPayment, 2)} detail={`${term} fixed payments. Taxes, insurance, and fees are not included.`} />
                <Result label="Total interest" value={formatMoney(parsed.result.totalInterest, 2)} detail="Sum of the payments, minus the amount financed." />
                <Result label="Total paid" value={formatMoney(parsed.result.totalPaid, 2)} detail="Payments plus the down payment." />
                {parsed.result.upfrontFee > 0 ? (
                  <>
                    <Result label="Upfront fee" value={formatMoney(parsed.result.upfrontFee, 2)} detail="The percent you typed, applied to the amount financed." />
                    <Result label="Cash received" value={formatMoney(parsed.result.cashReceived, 2)} detail="Amount financed minus the fee." />
                    <Result label="Total cost of borrowing" value={formatMoney(parsed.result.totalCostOfBorrowing, 2)} detail="Total interest plus the upfront fee." />
                  </>
                ) : null}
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
            home improvement loan calculator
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
