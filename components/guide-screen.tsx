import Link from "next/link"
import { PRICE_AS_OF } from "@/data/prices"
import { defaultVariant, guidePath, projectLinkLabel, projectMeta } from "@/data/projects"
import { RELATED_TYPES } from "@/data/related-types"
import { hubCopy } from "@/data/hub-copy"
import { photoForProject } from "@/data/photos"
import { UnsplashPhoto } from "@/components/unsplash-photo"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { CreatedDate } from "@/components/created-date"
import { Disclaimer } from "@/components/disclaimer"
import { FaqSection } from "@/components/faq-section"
import { FinancingCalculator } from "@/components/financing-calculator"
import { PlanYourself } from "@/components/resources/plan-yourself"
import { ContentBlocks } from "@/components/resources/blocks"
import { RichText } from "@/components/resources/rich-text"
import { CostsByCity } from "@/components/costs-by-city"
import { RemodelRoiPanel } from "@/components/remodel-roi-panel"
import { EstimateCards } from "@/components/estimate-cards"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { computeEstimate, createInput } from "@/lib/estimate"
import { guideFaqs } from "@/lib/guide-faq"
import { listEstimates } from "@/lib/estimates-store"
import { projectPageUpdated, toIsoDate } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"
import { pageCreatedIso } from "@/lib/page-dates"
import { siteUrl } from "@/lib/site"
import type { ProjectType } from "@/lib/types"
import type { Metadata } from "next"
import { defaultShareImages } from "@/lib/share-image"
import { costPageDescription } from "@/lib/cost-meta"
import { formatInstalledRange, installedCaption } from "@/lib/labor"

export function guideMetadata(type: ProjectType): Metadata {
  const project = projectMeta(type)
  const title = project.seoTitle ?? project.guideTitle
  return {
    title,
    description: costPageDescription(project),
    alternates: { canonical: `/${project.guideSlug}` },
    openGraph: {
      title,
      description: costPageDescription(project),
      url: `/${project.guideSlug}`,
      images: defaultShareImages,
    },
  }
}

export async function GuideScreen({ type }: { type: ProjectType }) {
  const project = projectMeta(type)
  const sampleSize = project.typical[Math.min(1, project.typical.length - 1)]
  const sampleVariant = defaultVariant(type)
  const sampleEstimate = computeEstimate(
    createInput(type, {
      useSketch: false,
      lengthFt: sampleSize.length,
      widthFt: sampleSize.width,
      heightFt: project.heightFromWidth ? sampleSize.width : undefined,
      tier: "midrange",
      regionId: "national",
      variant: sampleSize.variant ?? sampleVariant,
    }),
  )
  const ranges = project.typical.map((size) => {
    const priced = (tier: "budget" | "midrange" | "premium") => {
      const estimate = computeEstimate(
        createInput(type, {
          useSketch: false,
          lengthFt: size.length,
          widthFt: size.width,
          heightFt: project.heightFromWidth ? size.width : undefined,
          variant: size.variant,
          tier,
          regionId: "national",
        }),
      )
      return formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)
    }
    return { ...size, budget: priced("budget"), mid: priced("midrange"), premium: priced("premium") }
  })
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  try {
    estimates = await listEstimates({ projectType: type, indexableOnly: true, caps: "hub", take: 40 })
  } catch {
    estimates = []
  }

  const faqs = guideFaqs(type)
  const middle = project.typical[Math.min(1, project.typical.length - 1)]
  const copy = hubCopy[type]

  return (
    <>
      <SiteHeader />
      {/* CLEANUP item 1: the header's container (1280 px, 20/40 px padding) and one 12-column grid. */}
      <main className="mx-auto grid max-w-[1280px] min-w-0 gap-8 px-5 py-10 lg:grid-cols-12 lg:gap-x-6 lg:px-10 [&>*]:min-w-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl()}/` },
                { "@type": "ListItem", position: 2, name: project.guideTitle, item: `${siteUrl()}/${project.guideSlug}` },
              ],
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(webPageLd({ name: project.guideTitle, path: `/${project.guideSlug}`, modified: toIsoDate(projectPageUpdated(type)) })),
          }}
        />
        <div className="lg:col-span-12">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: project.guideTitle }]} />
        </div>
        {photoForProject(type) ? (
          <div className="relative min-h-[280px] overflow-hidden rounded-[1.75rem] lg:col-span-12">
            <UnsplashPhoto photo={photoForProject(type)!} width={1600} height={800} className="absolute inset-0 size-full object-cover" alt="" linked fill />
            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="relative z-20 flex min-h-[280px] items-end p-7 text-white lg:p-12">
              <div>
                <h1 className="font-display text-[40px] leading-[1.02] font-extrabold text-white lg:text-[56px]">{project.guideTitle}</h1>
                <CreatedDate iso={pageCreatedIso(`/${project.guideSlug}`)} className="mt-3 text-[14px] text-white/80" />
                <p className="mt-3 max-w-xl text-[18px] text-white/90">{project.lede}</p>
              </div>
            </div>
          </div>
        ) : (
          <header className="lg:col-span-8">
            <h1 className="text-4xl leading-tight">{project.guideTitle}</h1>
            <CreatedDate iso={pageCreatedIso(`/${project.guideSlug}`)} className="mt-2 text-sm text-muted-foreground" />
            <p className="mt-3 text-lg leading-8 text-muted-foreground">{project.lede}</p>
            <p className="mt-3 text-sm leading-6">{project.dimensionHint}</p>
          </header>
        )}
        <div className="grid min-w-0 content-start gap-8 lg:col-span-8 lg:col-start-1 [&>*]:min-w-0">
          {copy?.blocks?.length ? (
            <div className="grid gap-4">
              <ContentBlocks blocks={copy.blocks} />
            </div>
          ) : null}
          {copy?.heading ? (
            <section>
              <h2 className="text-2xl">{copy.heading}</h2>
              {copy.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-base leading-7">
                  <RichText text={paragraph} />
                </p>
              ))}
              {type === "basement" ? (
                <p className="mt-3 text-base leading-7">
                  For one Midwest city, see{" "}
                  <Link href="/locations/grand-rapids-mi" className="font-medium text-primary underline-offset-4 hover:underline">
                    Grand Rapids remodel estimates
                  </Link>
                  .
                </p>
              ) : null}
            </section>
          ) : null}
          <section>
            <h2 className="text-2xl">{copy?.materialsHeading ?? "What the materials list includes"}</h2>
            {copy?.materialsIntro ? <p className="mt-3 text-base leading-7"><RichText text={copy.materialsIntro} /></p> : null}
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {project.includes.map((item) => (
                <li key={item} className="rounded-lg border border-border bg-card px-3 py-2 text-sm">{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-2xl">Typical installed ranges</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              National average from the price file dated {PRICE_AS_OF}, for a single rectangle with standard openings. Each figure is materials plus labor. {installedCaption(type)}. Your sketch, tier, and region will move these numbers.
            </p>
            {/* CLEANUP item 12: stacked cards below 640 px, a scrolling table with an edge fade above. */}
            <ul className="mt-4 grid gap-3 sm:hidden" data-testid="ranges-cards">
              {ranges.map((row) => (
                <li key={row.label} className="rounded-xl border border-border bg-card p-3 text-sm">
                  <div className="font-semibold">{row.label}</div>
                  <dl className="mt-2 grid grid-cols-3 gap-2">
                    <div><dt className="text-xs text-muted-foreground">Budget</dt><dd className="mono">{row.budget}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Mid-range</dt><dd className="mono">{row.mid}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Premium</dt><dd className="mono">{row.premium}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
            <div className="table-scroll mt-4 hidden max-w-full min-w-0 overflow-x-auto rounded-xl border border-border sm:block">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="sr-only">Installed totals by size and tier, materials plus labor</caption>
                <thead className="bg-muted/70 text-xs tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-3 py-2 font-medium">Size</th>
                    <th className="px-3 py-2 font-medium">Budget</th>
                    <th className="px-3 py-2 font-medium">Mid-range</th>
                    <th className="px-3 py-2 font-medium">Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {ranges.map((row) => (
                    <tr key={row.label} className="border-t border-border">
                      <td className="px-3 py-3">{row.label}</td>
                      <td className="px-3 py-3">{row.budget}</td>
                      <td className="px-3 py-3">{row.mid}</td>
                      <td className="px-3 py-3">{row.premium}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <RemodelRoiPanel
            projectType={type}
            tier="midrange"
            variant={sampleVariant}
            priceRegionId="national"
            illustrativeCost={sampleEstimate.materialTotal}
            illustrativeLabel={`the mid-range materials figure for ${sampleSize.label}`}
          />
          <FaqSection
            title="Questions about this estimate"
            intro={`Answers use the mid-range national estimate for ${middle.label.toLowerCase()}, the same size as the middle row above. Price file dated ${PRICE_AS_OF}. Installed figures add materials and labor. ${installedCaption(type)}.`}
            items={faqs}
          />
          {/* Review follow-up 8: the section is left out when the library is empty or unavailable. */}
          {estimates.length > 0 ? (
            <section>
              <h2 className="text-2xl">Estimates of this type</h2>
              <div className="mt-4">
                <EstimateCards estimates={estimates} />
              </div>
            </section>
          ) : null}
          {/* CLEANUP item 13: financing sits below the guide content, collapsed. */}
          <details className="group rounded-[1.25rem] border border-line bg-white p-5" data-testid="financing-panel">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-[20px] font-bold [&::-webkit-details-marker]:hidden">
              Paying over time?
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-sand text-sm transition group-open:rotate-180">▾</span>
            </summary>
            <div className="mt-4">
              <FinancingCalculator
                mode="compact"
                materialsSubtotal={sampleEstimate.materialTotal}
                laborLow={sampleEstimate.laborLow}
                laborHigh={sampleEstimate.laborHigh}
                costHint={`Starts as the mid-range material subtotal for ${sampleSize.label}, at national prices. Change it if you want a different amount.`}
              />
            </div>
          </details>
          <CostsByCity projectType={type} />
          <PlanYourself projectType={type} />
          <div>
            <Link href={`/workspace?type=${type}`} className="btn-primary whitespace-nowrap" aria-label={`Price this ${project.name.toLowerCase()} in the workspace`}>
              Price mine
            </Link>
          </div>
          <Disclaimer />
        </div>
        <aside className="min-w-0 lg:col-span-4">
          <div className="grid gap-4 lg:sticky lg:top-[92px]">
            <section className="rounded-[1.25rem] border border-line bg-white p-5">
              <h2 className="text-lg font-semibold">Related project guides</h2>
              <ul className="mt-2 grid">
                {RELATED_TYPES[type].map((related) => (
                  <li key={related} className="border-t border-line first:border-t-0">
                    <Link href={guidePath(related)} className="flex min-h-11 items-center text-[15px] font-medium hover:text-brick">
                      {projectLinkLabel(projectMeta(related))} →
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <Link href={`/quote-checker?type=${type}`} className="btn-tertiary" aria-label="Check a contractor quote for this project">
              Check quote
            </Link>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </>
  )
}
