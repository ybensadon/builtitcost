import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { cacheLife, cacheTag } from "next/cache"
import type { Metadata } from "next"
import { guidePath, projectMeta } from "@/data/projects"
import { BuildItForMe } from "@/components/build-it-for-me"
import { PlanYourself } from "@/components/resources/plan-yourself"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { EstimateCards } from "@/components/estimate-cards"
import { EstimateDocument } from "@/components/estimate-document"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { getContractors } from "@/lib/contractors"
import { getEstimate, listRelated } from "@/lib/estimates-store"
import { SITE_NAME, siteUrl } from "@/lib/site"

export async function generateStaticParams() {
  try {
    const { listSitemapEstimates } = await import("@/lib/estimates-store")
    const rows = await listSitemapEstimates()
    return rows.map((row) => ({ slug: row.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  "use cache"
  cacheLife("hours")
  const { slug } = await props.params
  cacheTag("estimates", `estimate:${slug}`)
  try {
    const estimate = await getEstimate(slug)
    if (!estimate) return { title: "Estimate not found" }
    return {
      title: estimate.title,
      description: estimate.metaDescription,
      alternates: { canonical: `/estimates/${estimate.slug}` },
      robots: estimate.indexable ? { index: true, follow: true } : { index: false, follow: true },
      openGraph: {
        title: estimate.title,
        description: estimate.metaDescription,
        url: `/estimates/${estimate.slug}`,
        type: "article",
      },
    }
  } catch {
    return { title: "Estimate", robots: { index: false, follow: false } }
  }
}

export default function EstimatePage(props: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<p className="px-4 py-10 text-sm">Loading this estimate…</p>}>
        <EstimateBody params={props.params} />
      </Suspense>
      <SiteFooter />
    </>
  )
}

async function EstimateBody({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let estimate: Awaited<ReturnType<typeof getEstimate>>
  try {
    estimate = await getEstimate(slug)
  } catch {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-sm">The estimate library is unavailable. Run npm run db:setup.</p>
  }
  if (!estimate) notFound()
  try {
    return await EstimateView(estimate)
  } catch {
    return <p className="mx-auto max-w-3xl px-4 py-10 text-sm">The estimate library is unavailable. Run npm run db:setup.</p>
  }
}

async function EstimateView(estimate: NonNullable<Awaited<ReturnType<typeof getEstimate>>>) {
  const project = projectMeta(estimate.projectType)
  const related = await listRelated(estimate).catch(() => [])
  const contractors = await getContractors({
    projectType: estimate.projectType,
    zip: estimate.zip,
    city: estimate.city,
    state: estimate.state,
  })
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/estimates", label: "Estimates" },
    { href: guidePath(estimate.projectType), label: project.guideTitle },
    ...(estimate.locationSlug
      ? [{ href: `/locations/${estimate.locationSlug}`, label: `${estimate.city}, ${estimate.state}` }]
      : []),
    { label: estimate.title },
  ]
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.label,
          item: crumb.href ? `${siteUrl()}${crumb.href}` : `${siteUrl()}/estimates/${estimate.slug}`,
        })),
      },
      {
        "@type": "Article",
        headline: estimate.title,
        description: estimate.metaDescription,
        datePublished: estimate.createdAt,
        dateModified: estimate.updatedAt,
        author: { "@type": "Organization", name: SITE_NAME },
        mainEntityOfPage: `${siteUrl()}/estimates/${estimate.slug}`,
      },
      ...(estimate.faq.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: estimate.faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
    ],
  }

  return (
    <main className="mx-auto grid min-w-0 max-w-6xl gap-8 px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="no-print">
        <Breadcrumbs items={crumbs} />
      </div>
      <EstimateDocument
        title={estimate.title}
        input={estimate.input}
        lines={estimate.lines}
        materialTotal={estimate.materialTotal}
        laborLow={estimate.laborLow}
        laborHigh={estimate.laborHigh}
        laborBasis={estimate.laborBasis}
        floorArea={estimate.floorArea}
        regionLabel={estimate.regionLabel}
        multiplier={estimate.multiplier}
        narrative={estimate.narrative}
        faq={estimate.faq}
        slug={estimate.slug}
        indexable={estimate.indexable}
        noindexReason={estimate.noindexReason}
      />
      <BuildItForMe
        result={contractors}
        estimateSlug={estimate.slug}
        projectType={estimate.projectType}
        zip={estimate.zip}
        city={estimate.city}
        state={estimate.state}
      />
      <section className="no-print rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
        <h2 className="text-2xl text-primary-foreground">Use this as a starting point</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-primary-foreground/80">
          Customize copies the quantities into the workspace. Start your own if this size or city is not yours. Either way, a new publish gets a new page.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`/workspace?from=${estimate.slug}`} className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-medium text-primary">
            Customize this estimate
          </Link>
          <Link href={`/workspace?type=${estimate.projectType}`} className="inline-flex h-10 items-center rounded-lg border border-white/40 px-4 text-sm font-medium">
            Start your own estimate
          </Link>
        </div>
      </section>
      <PlanYourself projectType={estimate.projectType} />
      {related.length > 0 ? (
        <section className="no-print">
          <h2 className="text-2xl">Related projects</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Same kind of job first, then nearby project types, then a similar budget or region.
          </p>
          <div className="mt-4">
            <EstimateCards estimates={related} featured />
          </div>
        </section>
      ) : null}
    </main>
  )
}
