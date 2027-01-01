import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { estimateIsSearchIndexed } from "@/data/noindex-estimate-slugs"
import { guidePath, projectLinkLabel, projectMeta } from "@/data/projects"
import { PlanYourself } from "@/components/resources/plan-yourself"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { EstimateCards } from "@/components/estimate-cards"
import { ResultView } from "@/components/result-view"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { getEstimate, listLocations, listRelated } from "@/lib/estimates-store"
import { isIndexedLocation } from "@/lib/location-index"
import { estimatesShareImages } from "@/lib/share-image"
import { shortCrumb } from "@/lib/size-label"
import { organizationNode } from "@/lib/jsonld"
import { OWNER_NAME, siteUrl } from "@/lib/site"
import { optionsHrefFor } from "@/lib/options"
import { buildMetaDescription } from "@/lib/content"
import { computeEstimate } from "@/lib/estimate"

export async function generateStaticParams() {
  try {
    const { listPublishedEstimates } = await import("@/lib/estimates-store")
    const rows = await listPublishedEstimates()
    return rows.map((row) => ({ slug: row.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  try {
    const estimate = await getEstimate(slug)
    if (!estimate || estimate.unpublishedAt) notFound()
    const listed = estimateIsSearchIndexed(estimate)
    const computed = computeEstimate(estimate.input)
    return {
      // Titles are 60 characters or fewer already, so the " · BuildItCost" suffix is skipped.
      title: { absolute: estimate.title },
      description: buildMetaDescription(estimate.input, computed),
      alternates: { canonical: `/estimates/${estimate.slug}` },
      robots: listed ? { index: true, follow: true } : { index: false, follow: true },
      openGraph: {
        title: estimate.title,
        description: buildMetaDescription(estimate.input, computeEstimate(estimate.input)),
        url: `/estimates/${estimate.slug}`,
        type: "article",
        images: estimatesShareImages,
      },
    }
  } catch {
    return { title: "Estimate", robots: { index: false, follow: false } }
  }
}

export default async function EstimatePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  let estimate: Awaited<ReturnType<typeof getEstimate>>
  try {
    estimate = await getEstimate(slug)
  } catch {
    return (
      <>
        <SiteHeader />
        <p className="mx-auto max-w-3xl px-4 py-10 text-sm">The estimate library isn&apos;t available right now. Please try again later.</p>
        <SiteFooter />
      </>
    )
  }
  if (!estimate || estimate.unpublishedAt) notFound()
  let view: Awaited<ReturnType<typeof EstimateView>> | null = null
  try {
    view = await EstimateView(estimate)
  } catch {
    view = null
  }
  if (!view) {
    return (
      <>
        <SiteHeader />
        <p className="mx-auto max-w-3xl px-4 py-10 text-sm">The estimate library isn&apos;t available right now. Please try again later.</p>
        <SiteFooter />
      </>
    )
  }
  return (
    <>
      <SiteHeader />
      {view}
      <SiteFooter leaveBarRoom />
    </>
  )
}

async function EstimateView(estimate: NonNullable<Awaited<ReturnType<typeof getEstimate>>>) {
  const project = projectMeta(estimate.projectType)
  const related = await listRelated(estimate).catch(() => [])
  const locations = estimate.locationSlug ? await listLocations().catch(() => []) : []
  const location = locations.find((item) => item.slug === estimate.locationSlug)
  const locationHref = location && isIndexedLocation(location) ? `/locations/${location.slug}` : undefined
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/estimates", label: "Estimates" },
    { href: guidePath(estimate.projectType), label: projectLinkLabel(project) },
    ...(estimate.locationSlug
      ? [{ href: locationHref, label: `${estimate.city}, ${estimate.state}` }]
      : []),
    { label: shortCrumb(estimate.input) },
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
          ...(crumb.href
            ? { item: `${siteUrl()}${crumb.href}` }
            : index === crumbs.length - 1
              ? { item: `${siteUrl()}/estimates/${estimate.slug}` }
              : {}),
        })),
      },
      {
        "@type": "Article",
        headline: estimate.title,
        description: buildMetaDescription(estimate.input, computeEstimate(estimate.input)),
        datePublished: estimate.createdAt,
        dateModified: estimate.updatedAt,
        author: { "@type": "Person", name: OWNER_NAME, url: `${siteUrl()}/about` },
        publisher: organizationNode(),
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
    <main className="mx-auto grid min-w-0 max-w-[1280px] gap-8 px-5 py-8 pb-28 lg:px-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="no-print">
        <Breadcrumbs items={crumbs} />
      </div>
      {estimate.visibility !== "public" || !estimate.indexable ? (
        <p className="no-print rounded-lg border border-border bg-accent px-3 py-2 text-sm">
          This estimate is private: anyone with the link can open it, but it is not listed on the site or in search results.
        </p>
      ) : null}
      <ResultView
        initialInput={estimate.input}
        narrative={estimate.narrative}
        faq={estimate.faq}
        slug={estimate.slug}
      />
      <section className="no-print rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
        <h2 className="text-2xl text-primary-foreground">Use this as a starting point</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-primary-foreground/80">
          Price mine copies the quantities into the workspace. See options opens the comparison for this project. Either way, a new publish gets a new page.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`/workspace?from=${estimate.slug}`} className="inline-flex min-h-12 items-center rounded-lg bg-white px-4 py-2 text-base font-medium text-primary" aria-label="Customize this estimate">
            Price mine
          </Link>
          <Link href={optionsHrefFor(estimate.projectType)} className="inline-flex min-h-12 items-center whitespace-nowrap rounded-lg border border-white/40 px-4 py-2 text-base font-medium" aria-label="See options for this project">
            See options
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
