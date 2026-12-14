/**
 * Server layout for the three estimator job pages (/roofing-cost, /interior-painting-cost, /flooring-cost).
 * The URLs, titles, descriptions and canonicals stay the same (guideMetadata). The estimator sits right under
 * the page head; the existing guide copy and any sample estimates follow in the 8-column content column.
 */
import Link from "next/link"
import { guidePath, projectMeta } from "@/data/projects"
import { RELATED_TYPES } from "@/data/related-types"
import { hubCopy } from "@/data/hub-copy"
import { CostsByCity } from "@/components/costs-by-city"
import { Disclaimer } from "@/components/disclaimer"
import { FinancingCalculator } from "@/components/financing-calculator"
import { EstimateCards } from "@/components/estimate-cards"
import { PlanYourself } from "@/components/resources/plan-yourself"
import { RichText } from "@/components/resources/rich-text"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { estimate } from "@/lib/estimator/engine"
import { getJobCatalog } from "@/lib/estimator/jobs"
import { listStates } from "@/lib/estimator/location"
import { inputFromQuery } from "@/lib/estimator/query"
import type { EstimateResult } from "@/lib/estimator/types"
import { apiParams, canEstimate, initialState, monthYear, reconcileResult, unitHint, type JobId, type UiState } from "@/lib/estimator/ui"
import { listEstimates } from "@/lib/estimates-store"
import { siteUrl } from "@/lib/site"
import type { ProjectType } from "@/lib/types"
import { JOB_COPY } from "./copy"
import { Estimator } from "./estimator"

export type PageParams = Record<string, string | string[] | undefined>

/** Server-side first render: prices the inputs only when they include the visitor's own size (no-JS support too). */
export function serverResult(state: UiState, catalog: ReturnType<typeof getJobCatalog>): EstimateResult | null {
  if (!canEstimate(state, catalog)) return null
  try {
    return reconcileResult(estimate(inputFromQuery(apiParams(state))))
  } catch {
    return null
  }
}

export async function EstimatorPage({
  job,
  initialOverride,
  banner,
}: {
  job: JobId
  /** Inputs the visitor saved themselves (visualizer session), used only when the URL carries none. */
  initialOverride?: UiState | null
  banner?: React.ReactNode
}) {
  const catalog = getJobCatalog(job)
  const copy = JOB_COPY[job]
  const type = catalog.job.legacyType as ProjectType
  const project = projectMeta(type)
  // The page is prerendered with an empty estimator: no default size is shown (DESIGN 15.3). Inputs in the URL
  // (a shared link) are read by the estimator in the browser, so the page stays static under Cache Components.
  const initial = initialOverride ?? initialState(job, catalog)
  const initialResult = serverResult(initial, catalog)
  const priceMonth = monthYear(catalog.sources[0]?.retrieved ?? "")
  const hub = hubCopy[type]
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  try {
    estimates = await listEstimates({ projectType: type, indexableOnly: true, caps: "hub", take: 40 })
  } catch {
    // Library unavailable: the section is simply left out (review B1).
    estimates = []
  }
  const unit = job === "painting" ? "room" : "sq ft"
  const tableRows =
    job === "painting"
      ? (catalog.rooms ?? []).map((room) => ({ label: room.label, value: unitHint(room.perRoom.low, room.perRoom.high) }))
      : catalog.options.map((option) => ({ label: option.label, value: unitHint(option.perUnit.low, option.perUnit.high) }))
  const source = catalog.sources[0]

  return (
    <>
      <SiteHeader />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteUrl() + "/" },
                { "@type": "ListItem", position: 2, name: catalog.job.label, item: siteUrl() + "/" + project.guideSlug },
              ],
            }),
          }}
        />
        <div className="est">
          {banner ?? null}
          <div className="wrap">
            <div className="g12">
              <nav className="crumbs s12" aria-label="Breadcrumb">
                <Link href="/">Home</Link> / <Link href="/estimate">Cost estimates</Link> / {catalog.job.label}
              </nav>
              <div className="page-head s8">
                <h1>{copy.h1}</h1>
                <p className="lead">{copy.lead}</p>
                <p className="meta">Prices dated {priceMonth} · AI-assisted planning estimate, not a quote</p>
              </div>
            </div>
          </div>
        </div>
        <Estimator
          catalog={catalog}
          states={listStates()}
          initial={initial}
          initialResult={initialResult}
          priceMonth={priceMonth}
          aside={
            <div className="card aside">
              <h3>Related</h3>
              {RELATED_TYPES[type].slice(0, 4).map((related) => (
                <Link key={related} href={guidePath(related)}>{projectMeta(related).guideTitle} →</Link>
              ))}
              <Link href="/guides/how-to-read-a-quote">How to read a contractor&apos;s quote →</Link>
              <Link href="/methodology">How we estimate →</Link>
              <Link href={"/quote-checker?type=" + type}>Check a contractor quote for this project →</Link>
            </div>
          }
        >
          <section>
            <h2>{capitalize(catalog.job.searchPhrase)} by {job === "painting" ? "room type" : "material"}</h2>
            <p>
              National installed cost per {unit}, materials and labor, from{" "}
              {source ? <a href={source.url} rel="noopener">{source.publisher}: {source.title}</a> : "the source"}, read {source ? new Date(source.retrieved + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : ""}.
              {catalog.hidden.length ? " Options without a published per-" + unit + " price are left out." : ""}
            </p>
            <table className="tbl">
              <thead>
                <tr>
                  <th>{job === "painting" ? "Room" : "Material"}</th>
                  <th>Installed, per {unit}</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td className="n">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          {hub ? (
            <section>
              <h2>{hub.heading}</h2>
              {(hub.paragraphs ?? []).map((paragraph) => (
                <p key={paragraph}>
                  <RichText text={paragraph} />
                </p>
              ))}
            </section>
          ) : null}
          <section>
            <h2>What the materials list includes</h2>
            <ul className="ticks">
              {project.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          {/* Review B1: the old materials-list FAQ (sample size, subtotal, regional factor) is not shown under the
              estimator; it stays on the other guide pages. Sample estimates show only when the library has some. */}
          {estimates.length > 0 ? (
            <section>
              <h2>Sample estimates</h2>
              <div style={{ marginTop: 16 }}>
                <EstimateCards estimates={estimates} />
              </div>
            </section>
          ) : null}
          <CostsByCity projectType={type} />
          <PlanYourself projectType={type} />
          {/* Same "Paying over time?" block the other cost hubs use. Placement is for UI/UX review:
              the estimator also has its own result-gated panel, which this does not change. */}
          <details className="group rounded-[1.25rem] border border-line bg-white p-5" data-testid="hub-financing-panel">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-[20px] font-bold [&::-webkit-details-marker]:hidden">
              Paying over time?
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-sand text-sm transition group-open:rotate-180">▾</span>
            </summary>
            <div className="mt-4">
              <FinancingCalculator
                mode="compact"
                costHint="Type the project cost you want to plan. Nothing is filled in from the estimator above."
              />
            </div>
          </details>
          <Disclaimer />
        </Estimator>
      </main>
      <SiteFooter leaveBarRoom />
    </>
  )
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
