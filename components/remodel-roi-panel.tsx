import Link from "next/link"
import { CVV_SOURCE, cvvRegionUrl } from "@/data/cost-vs-value-2025"
import { NAR_SOURCE } from "@/data/nar-remodeling-2025"
import { formatMoney } from "@/lib/format"
import { formatRoiPercent, illustratedResale, roiPlacement } from "@/lib/remodel-roi"
import type { ProjectType, Tier } from "@/lib/types"

export function RemodelRoiPanel({
  projectType,
  tier,
  variant = "",
  priceRegionId,
  illustrativeCost,
  illustrativeLabel,
}: {
  projectType: ProjectType
  tier: Tier
  variant?: string
  priceRegionId: string
  illustrativeCost?: number
  illustrativeLabel?: string
}) {
  const placement = roiPlacement(projectType, tier, variant, priceRegionId)

  return (
    <section id="resale" className="plan-module min-w-0 scroll-mt-24">
      <h2 className="text-2xl">Cost recouped at resale</h2>
      {placement.kind === "none" ? (
        <p className="mt-2 max-w-3xl text-base leading-7">{placement.note}</p>
      ) : null}
      {placement.kind === "nar" ? (
        <NarBlock percent={placement.nar.costRecoveredPercent} label={placement.nar.label} why={placement.why} cost={illustrativeCost} costLabel={illustrativeLabel} />
      ) : null}
      {placement.kind === "cvv" ? (
        <div className="mt-3 grid min-w-0 gap-4">
          <p className="max-w-3xl text-base leading-7">{placement.why}</p>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <FigureCard
              title={`${formatRoiPercent(placement.national.costRecoupedPercent)} of cost recouped at resale`}
              kicker={`National · ${placement.project.name}`}
              figure={placement.national}
            />
            {placement.region ? (
              <FigureCard
                title={`${formatRoiPercent(placement.region.figure.costRecoupedPercent)} of cost recouped at resale`}
                kicker={`${placement.region.label} · ${placement.project.name}`}
                figure={placement.region.figure}
              />
            ) : null}
          </div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">{placement.regionNote}</p>
          {illustrativeCost != null && illustrativeCost > 0 ? (
            <p className="max-w-3xl text-base leading-7">
              Illustration only: {formatRoiPercent(placement.region?.figure.costRecoupedPercent ?? placement.national.costRecoupedPercent)} of {illustrativeLabel ?? "this estimate"} ({formatMoney(illustrativeCost)}) is {formatMoney(illustratedResale(illustrativeCost, placement.region?.figure.costRecoupedPercent ?? placement.national.costRecoupedPercent))}. The report’s own job cost is {formatMoney(placement.national.jobCost)} nationally, not this material list.
            </p>
          ) : null}
          {placement.nar ? (
            <p className="max-w-3xl text-base leading-7">
              A separate survey, the {NAR_SOURCE.name} ({NAR_SOURCE.published}), estimated that a {placement.nar.label.toLowerCase()} recovered {formatRoiPercent(placement.nar.costRecoveredPercent)} of project cost. That percent is not the Cost vs. Value figure above.
            </p>
          ) : null}
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            Source: {CVV_SOURCE.name}, {CVV_SOURCE.publicationYear}. Job cost, resale value, and cost recouped are the published national
            {placement.region ? ` and ${placement.region.label}` : ""} figures.{" "}
            <a className="underline underline-offset-4" href={placement.region ? cvvRegionUrl(placement.region.id) : CVV_SOURCE.url} rel="noopener noreferrer">
              {placement.region ? `${placement.region.label} table` : "2025 national table"}
            </a>
            . Retrieved {CVV_SOURCE.retrieved}.{" "}
            <Link className="underline underline-offset-4" href="/tools/remodel-roi">
              All sourced projects
            </Link>
            .
          </p>
        </div>
      ) : null}
    </section>
  )
}

function FigureCard({
  title,
  kicker,
  figure,
}: {
  title: string
  kicker: string
  figure: { jobCost: number; resaleValue: number; costRecoupedPercent: number }
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-border bg-card p-4">
      <p className="text-sm leading-6 text-muted-foreground">{kicker}</p>
      <p className="mt-1 font-display text-2xl leading-tight">{title}</p>
      <dl className="mt-3 grid gap-2 text-base leading-6">
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
          <dt>Report job cost</dt>
          <dd className="font-medium">{formatMoney(figure.jobCost)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
          <dt>Report resale value</dt>
          <dd className="font-medium">{formatMoney(figure.resaleValue)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
          <dt>Cost recouped, {CVV_SOURCE.publicationYear}</dt>
          <dd className="font-medium">{formatRoiPercent(figure.costRecoupedPercent)}</dd>
        </div>
      </dl>
    </article>
  )
}

function NarBlock({
  percent,
  label,
  why,
  cost,
  costLabel,
}: {
  percent: number
  label: string
  why: string
  cost?: number
  costLabel?: string
}) {
  return (
    <div className="mt-3 grid min-w-0 gap-3">
      <p className="max-w-3xl text-base leading-7">{why}</p>
      <article className="min-w-0 rounded-2xl border border-border bg-card p-4">
        <p className="text-sm leading-6 text-muted-foreground">{label} · {NAR_SOURCE.name}</p>
        <p className="mt-1 font-display text-2xl leading-tight">{formatRoiPercent(percent)} of cost recovered</p>
        <p className="mt-2 text-base leading-7 text-muted-foreground">
          The chart publishes this rate. It does not give a job-cost and resale-value pair on the page we transcribed, so those dollars are omitted.
        </p>
      </article>
      {cost != null && cost > 0 ? (
        <p className="max-w-3xl text-base leading-7">
          Illustration only: {formatRoiPercent(percent)} of {costLabel ?? "this estimate"} ({formatMoney(cost)}) is {formatMoney(illustratedResale(cost, percent))}. That is the published rate applied to your materials, not a sale price.
        </p>
      ) : null}
      <p className="text-sm leading-6 text-muted-foreground">
        Source: {NAR_SOURCE.name}, {NAR_SOURCE.published}. Retrieved {NAR_SOURCE.retrieved}.{" "}
        <a className="underline underline-offset-4" href={NAR_SOURCE.url} rel="noopener noreferrer">
          Report PDF
        </a>
        .
      </p>
    </div>
  )
}
