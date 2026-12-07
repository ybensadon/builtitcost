import Link from "next/link"
import { PRICE_AS_OF } from "@/data/prices"
import { defaultVariant, guidePath, projectMeta } from "@/data/projects"
import { RELATED_TYPES } from "@/data/related-types"
import { hubCopy } from "@/data/hub-copy"
import { photoForProject } from "@/data/photos"
import { UnsplashPhoto } from "@/components/unsplash-photo"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { Disclaimer } from "@/components/disclaimer"
import { FaqSection } from "@/components/faq-section"
import { FinancingCalculator } from "@/components/financing-calculator"
import { PlanYourself } from "@/components/resources/plan-yourself"
import { RichText } from "@/components/resources/rich-text"
import { RemodelRoiPanel } from "@/components/remodel-roi-panel"
import { EstimateCards } from "@/components/estimate-cards"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { computeEstimate, createInput } from "@/lib/estimate"
import { guideFaqs } from "@/lib/guide-faq"
import { formatMoney } from "@/lib/format"
import { listEstimates } from "@/lib/estimates-store"
import { projectPageUpdated } from "@/lib/dates"
import { siteUrl } from "@/lib/site"
import type { ProjectType } from "@/lib/types"
import type { Metadata } from "next"
import { defaultShareImages } from "@/lib/share-image"

export function guideMetadata(type: ProjectType): Metadata {
  const project = projectMeta(type)
  return {
    title: project.guideTitle,
    description: project.guideDescription,
    alternates: { canonical: `/${project.guideSlug}` },
    openGraph: {
      title: project.guideTitle,
      description: project.guideDescription,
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
    const priced = (tier: "budget" | "midrange" | "premium") =>
      computeEstimate(
        createInput(type, {
          useSketch: false,
          lengthFt: size.length,
          widthFt: size.width,
          heightFt: project.heightFromWidth ? size.width : undefined,
          variant: size.variant,
          tier,
          regionId: "national",
        }),
      ).materialTotal
    return { ...size, budget: priced("budget"), mid: priced("midrange"), premium: priced("premium") }
  })
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  let dbError = false
  try {
    estimates = await listEstimates({ projectType: type, indexableOnly: true, caps: "hub", take: 40 })
  } catch {
    dbError = true
  }

  const faqs = guideFaqs(type)
  const middle = project.typical[Math.min(1, project.typical.length - 1)]
  const copy = hubCopy[type]

  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-6xl gap-8 px-4 py-10 [&>*]:min-w-0">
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
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: project.guideTitle }]} />
        {photoForProject(type) ? (
          <div className="relative min-h-[280px] overflow-hidden rounded-[1.75rem]">
            <UnsplashPhoto photo={photoForProject(type)!} width={1600} height={800} className="absolute inset-0 size-full object-cover" alt="" linked />
            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="relative z-20 flex min-h-[280px] items-end p-7 text-white lg:p-12">
              <div>
                <h1 className="font-display text-[40px] leading-[1.02] font-extrabold text-white lg:text-[56px]">{project.guideTitle}</h1>
                <p className="mt-3 max-w-xl text-[18px] text-white/90">{project.lede}</p>
                <p className="mt-3 text-[14px] text-white/80">Updated {projectPageUpdated(type)}</p>
              </div>
            </div>
          </div>
        ) : (
          <header className="max-w-3xl">
            <h1 className="text-4xl leading-tight">{project.guideTitle}</h1>
            <p className="mt-3 text-lg leading-8 text-muted-foreground">{project.lede}</p>
            <p className="mt-2 text-sm text-muted-foreground">Updated {projectPageUpdated(type)}</p>
            <p className="mt-3 text-sm leading-6">{project.dimensionHint}</p>
          </header>
        )}
        {copy ? (
          <section>
            <h2 className="text-2xl">{copy.heading}</h2>
            {copy.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 max-w-3xl text-base leading-7">
                <RichText text={paragraph} />
              </p>
            ))}
          </section>
        ) : null}
        <section>
          <h2 className="text-2xl">What the materials list includes</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {project.includes.map((item) => (
              <li key={item} className="rounded-lg border border-border bg-card px-3 py-2 text-sm">{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl">Typical material ranges</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            National average from the price file dated {PRICE_AS_OF}, for a single rectangle with standard openings. Labor is not included. Your sketch, tier, and region will move these numbers.
          </p>
          <div className="mt-4 max-w-full min-w-0 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Material subtotals by size and tier</caption>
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
                    <td className="px-3 py-3">{formatMoney(row.budget)}</td>
                    <td className="px-3 py-3">{formatMoney(row.mid)}</td>
                    <td className="px-3 py-3">{formatMoney(row.premium)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <FinancingCalculator
          mode="compact"
          materialsSubtotal={sampleEstimate.materialTotal}
          laborLow={sampleEstimate.laborLow}
          laborHigh={sampleEstimate.laborHigh}
          costHint={`Starts as the mid-range material subtotal for ${sampleSize.label}, at national prices. Change it if you want a different amount.`}
        />
        <RemodelRoiPanel
          projectType={type}
          tier="midrange"
          variant={sampleVariant}
          priceRegionId="national"
          illustrativeCost={sampleEstimate.materialTotal}
          illustrativeLabel={`the mid-range material subtotal for ${sampleSize.label}`}
        />
        <FaqSection
          title="Questions about this estimate"
          intro={`Answers use the mid-range national estimate for ${middle.label.toLowerCase()}, the same size as the middle row above. Price file dated ${PRICE_AS_OF}. Labor is not in the material subtotal.`}
          items={faqs}
        />
        <p className="text-base">
          <Link href={`/quote-checker?type=${type}`} className="font-medium text-primary underline-offset-4 hover:underline">
            Check a contractor quote for this project
          </Link>
        </p>
        <section>
          <h2 className="text-2xl">Estimates of this type</h2>
          {dbError ? (
            <p className="mt-3 text-sm text-muted-foreground">The library is unavailable. Run npm run db:setup.</p>
          ) : estimates.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">No estimates in the library yet.</p>
          ) : (
            <div className="mt-4">
              <EstimateCards estimates={estimates} />
            </div>
          )}
        </section>
        <section>
          <h2 className="text-2xl">Related project guides</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {RELATED_TYPES[type].map((related) => (
              <li key={related}>
                <Link href={guidePath(related)} className="inline-flex rounded-full border border-border px-3 py-1.5 text-sm hover:border-primary/40">
                  {projectMeta(related).guideTitle}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <PlanYourself projectType={type} />
        <div>
          <Link href={`/workspace?type=${type}`} className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
            Start your own {project.name.toLowerCase()} estimate
          </Link>
        </div>
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}
