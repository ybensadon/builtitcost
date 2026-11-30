import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { EstimateCards } from "@/components/estimate-cards"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { listEstimates, listLocations } from "@/lib/estimates-store"
import { siteUrl } from "@/lib/site"

export async function generateStaticParams() {
  try {
    const locations = await listLocations()
    return locations.map((location) => ({ slug: location.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  const locations = await listLocations().catch(() => [])
  const location = locations.find((item) => item.slug === slug)
  if (!location) return { title: "Location" }
  const title = `Remodel material estimates in ${location.city}, ${location.state}`
  const description = `Published material takeoffs for remodels in ${location.city}, ${location.state}. Quantities, waste, and a separate labor range.`
  return {
    title,
    description,
    alternates: { canonical: `/locations/${slug}` },
    openGraph: { title, description, url: `/locations/${slug}` },
  }
}

export default async function LocationPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const locations = await listLocations().catch(() => [])
  const location = locations.find((item) => item.slug === slug)
  if (!location) notFound()
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  try {
    estimates = await listEstimates({ locationSlug: slug, indexableOnly: true, take: 40 })
  } catch {
    estimates = []
  }
  const crumbName = `${location.city}, ${location.state}`
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl()}/` },
                { "@type": "ListItem", position: 2, name: "Locations", item: `${siteUrl()}/locations` },
                { "@type": "ListItem", position: 3, name: crumbName, item: `${siteUrl()}/locations/${slug}` },
              ],
            }),
          }}
        />
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/" className="underline-offset-4 hover:underline">Home</Link>
          <span aria-hidden> / </span>
          <Link href="/locations" className="underline-offset-4 hover:underline">Locations</Link>
          <span aria-hidden> / </span>
          <span className="text-foreground">{location.city}, {location.state}</span>
        </nav>
        <h1 className="mt-4 text-4xl">Remodel estimates in {location.city}, {location.state}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          These pages use a regional price multiplier chosen by the person who published them. They are planning averages, not local quotes.
        </p>
        <div className="mt-6">
          <EstimateCards estimates={estimates} />
        </div>
        <p className="mt-8">
          <Link href="/workspace" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
            Start your own estimate
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  )
}
