/**
 * /<job>-cost/visualize: "See it on your home" (DESIGN 11). noindex, 404 when the flag is off, never in the
 * sitemap. The estimate summary comes from the URL inputs (or the visitor's own saved inputs) via the engine.
 */
import type { Metadata } from "next"
import { cookies } from "next/headers"
import Link from "next/link"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { JOB_COPY } from "@/components/estimator/copy"
import { serverResult, type PageParams } from "@/components/estimator/estimator-page"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { getJobCatalog } from "@/lib/estimator/jobs"
import { canEstimate, initialState, levelBadge, moneyRange, shareSummary, shareUrl, subLine, type JobId } from "@/lib/estimator/ui"
import { siteUrl } from "@/lib/site"
import { VIZ_COOKIE, VIZ_PAGE_PATH, visualizerOnFor } from "@/lib/visualizer/config"
import { restoredState } from "@/lib/visualizer/inputs"
import { VIZ_OPTIONS } from "@/lib/visualizer/options"
import { defaultDeps, lookupSession, sessionView } from "@/lib/visualizer/service"
import { Visualizer, type VizEstimate } from "./visualizer"

export function visualizerMetadata(job: JobId): Metadata {
  return {
    title: "See it on your home (AI preview) | " + JOB_COPY[job].h1,
    robots: { index: false, follow: false, nocache: true },
    alternates: { canonical: null },
  }
}

export async function VisualizerPage({ job, searchParams }: { job: JobId; searchParams: PageParams }) {
  if (!visualizerOnFor(job)) notFound()
  await connection()
  const catalog = getJobCatalog(job)
  const copy = JOB_COPY[job]
  const token = (await cookies()).get(VIZ_COOKIE)?.value ?? null
  const deps = await defaultDeps()
  const lookup = await lookupSession(token, deps)
  const view = lookup.status === "live" ? await sessionView(lookup.session, deps, job) : null

  const fromUrl = initialState(job, catalog, searchParams)
  const state = canEstimate(fromUrl, catalog) ? fromUrl : (restoredState(job, catalog, view?.inputs, searchParams) ?? fromUrl)
  const result = serverResult(state, catalog)
  const pagePath = VIZ_PAGE_PATH[job]
  let estimate: VizEstimate | null = null
  if (result) {
    const sub = subLine(state, result)
    const badge = levelBadge(result)
    const absolute = shareUrl(siteUrl(), pagePath, state, catalog)
    estimate = {
      range: moneyRange(result.low, result.high),
      sub: (sub.lead + sub.bold + sub.tail).replace(/^for /, "").replace(/^./, (c) => c.toUpperCase()),
      badgeLevel: badge.level,
      badgeText: badge.text,
      option: state.option,
      summary: shareSummary(result, absolute).split("\n")[0],
      url: absolute,
      zipIncluded: /^\d{5}$/.test(state.zip),
    }
  }
  const estimateHref = shareUrl("", pagePath, state, catalog)
  const otherBrowser = lookup.status === "none" && searchParams.view === "gallery"
  const opts = VIZ_OPTIONS[job]

  return (
    <>
      <SiteHeader />
      <main className="est">
        <div className="wrap">
          <div className="g12">
            <nav className="crumbs s12" aria-label="Breadcrumb">
              <Link href="/">Home</Link> / <Link href={estimateHref}>{catalog.job.label}</Link> / See it on your home
            </nav>
            <div className="page-head s8" style={{ paddingBottom: 20 }}>
              <h1>See it on your home</h1>
              <p className="lead">
                Upload a photo of your {opts.noun} and pick {job === "painting" ? "a color" : "a material and color"}. You&apos;ll get a few AI previews. Your estimate doesn&apos;t change.
              </p>
            </div>
          </div>
        </div>
        <Visualizer
          job={job}
          options={opts}
          initialView={view}
          initialStatus={lookup.status === "expired" ? "expired" : otherBrowser ? "other-browser" : "ok"}
          openShare={searchParams.share === "1"}
          estimate={estimate}
          estimateHref={estimateHref}
          estimatorTitle={copy.h1}
          priceHrefBase={pagePath}
          estimatorOptions={catalog.options.map((o) => ({ id: o.id, label: o.label }))}
        />
      </main>
      <SiteFooter />
    </>
  )
}
