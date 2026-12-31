import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { EstimateCards } from "@/components/estimate-cards"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { cityCostAnchor, guidePath, projectMeta } from "@/data/projects"
import { listEstimates, listLocations } from "@/lib/estimates-store"
import { isIndexedLocation } from "@/lib/location-index"
import { formatMoney } from "@/lib/format"
import { regionById, regions } from "@/lib/regions"
import { siteUrl } from "@/lib/site"
import { locationMeta } from "@/lib/location-meta"
import { webPageLd } from "@/lib/jsonld"
import { defaultShareImages } from "@/lib/share-image"
import { OPTIONS_HREF } from "@/lib/options"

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
  if (!location) notFound()
  const title = `Remodel estimates in ${location.city}, ${location.state}`
  const regionId = (await listEstimates({ locationSlug: slug, indexableOnly: true, take: 1 }).catch(() => []))[0]?.regionId
  const description = locationMeta(location.city, location.state, regionById(regionId).multiplier)
  const indexed = isIndexedLocation(location)
  return {
    title,
    description,
    alternates: { canonical: `/locations/${slug}` },
    // Thin location hubs stay out of the index (but links still count) until they hold enough public estimates,
    // unless they already earn Search Console impressions (lib/location-index.ts).
    robots: indexed ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title, description, url: `/locations/${slug}`, images: defaultShareImages },
  }
}

export default async function LocationPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const locations = await listLocations().catch(() => [])
  const location = locations.find((item) => item.slug === slug)
  if (!location) notFound()
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  try {
    estimates = await listEstimates({ locationSlug: slug, indexableOnly: true, caps: "location", take: 40 })
  } catch {
    estimates = []
  }
  const crumbName = `${location.city}, ${location.state}`
  const region = regionById(estimates[0]?.regionId)
  const indexed = isIndexedLocation(location)
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-5 lg:px-10 py-10">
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
        {indexed ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                webPageLd({
                  name: `Remodel estimates in ${location.city}, ${location.state}`,
                  path: `/locations/${slug}`,
                  published: location.publishedAt,
                  modified: location.updatedAt,
                }),
              ),
            }}
          />
        ) : null}
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/locations", label: "Locations" },
            { label: `${location.city}, ${location.state}` },
          ]}
        />
        <h1 className="mt-4 text-4xl">Remodel estimates in {location.city}, {location.state}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Prices here use BuildItCost&apos;s {region.label} factor of {region.multiplier.toFixed(2)}× on the national price file. That factor is a planning figure, not a quote for {location.city}.
        </p>
        <div className="mt-6">
          <EstimateCards estimates={estimates} />
        </div>
        <CityProjectLinks city={location.city} estimates={estimates} />
        {location.slug === "grand-rapids-mi" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Planning a basement finish? See{" "}
            <Link href="/guides/1000-sq-ft-basement-finishing-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              the 1,000 sq ft basement finishing sample job
            </Link>
            {" "}and{" "}
            <Link href="/guides/cost-to-add-a-bathroom-in-basement" className="font-medium text-primary underline-offset-4 hover:underline">
              the cost to add a bathroom in a basement
            </Link>
            . Planning a room addition? See{" "}
            <Link href="/guides/12x12-room-addition-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              the 12x12 room addition sample job
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "los-angeles-ca" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Planning a small patio? See{" "}
            <Link href="/guides/12x12-paver-patio-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              the 12x12 paver patio sample job
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "st-louis-mo" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Pricing drywall for one room? See{" "}
            <Link href="/guides/cost-to-drywall-a-12x12-room" className="font-medium text-primary underline-offset-4 hover:underline">
              the cost to drywall a 12x12 room
            </Link>
            . Comparing drywall bids? See{" "}
            <Link href="/guides/what-to-look-for-in-a-drywall-quote" className="font-medium text-primary underline-offset-4 hover:underline">
              what to look for in a drywall quote
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "fresno-ca" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Replacing a heat pump? See{" "}
            <Link href="/guides/3-ton-heat-pump-replacement-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              the 3 ton heat pump replacement sample job
            </Link>
            . Pricing gutters? See{" "}
            <Link href="/guides/gutter-cost-2000-sq-ft-house" className="font-medium text-primary underline-offset-4 hover:underline">
              gutter cost for a 2000 sq ft house
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "providence-ri" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Replacing a tub with a shower? See{" "}
            <Link href="/guides/tub-to-shower-conversion-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              the tub to shower conversion sample job
            </Link>
            . Comparing countertops? See{" "}
            <Link href="/guides/quartz-vs-granite-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              quartz vs granite cost
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "virginia-beach-va" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Comparing deck bids? See{" "}
            <Link href="/guides/what-to-look-for-in-a-deck-quote" className="font-medium text-primary underline-offset-4 hover:underline">
              what to look for in a deck quote
            </Link>
            {" "}and{" "}
            <Link href="/guides/deck-permit-guide" className="font-medium text-primary underline-offset-4 hover:underline">
              the deck permit guide
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "green-bay-wi" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Pricing carpet for one room? See{" "}
            <Link href="/guides/cost-to-carpet-a-12x12-room" className="font-medium text-primary underline-offset-4 hover:underline">
              the cost to carpet a 12x12 room
            </Link>
            .
          </p>
        ) : null}
        {location.slug === "dallas-tx" ? (
          <p className="mt-6 max-w-3xl text-base leading-7">
            Pricing a tile floor? See{" "}
            <Link href="/guides/500-sq-ft-tile-floor-cost" className="font-medium text-primary underline-offset-4 hover:underline">
              the 500 sq ft tile floor sample job
            </Link>
            {" "}and{" "}
            <Link href="/guides/what-to-look-for-in-a-flooring-quote" className="font-medium text-primary underline-offset-4 hover:underline">
              what to look for in a flooring quote
            </Link>
            .
          </p>
        ) : null}
        <NearbyCities city={location.city} state={location.state} slug={location.slug} locations={locations} />
        <RegionNotes
          city={location.city}
          regionLabel={region.label}
          multiplier={region.multiplier}
          example={estimates[0] ? { title: estimates[0].title, total: estimates[0].materialTotal + estimates[0].laborLow } : null}
        />
        <p className="mt-8">
          <Link href={OPTIONS_HREF} className="inline-flex min-h-12 items-center whitespace-nowrap rounded-lg bg-primary px-4 py-2 text-base font-medium text-primary-foreground" aria-label="See options">
            See options
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  )
}

function CityProjectLinks({
  city,
  estimates,
}: {
  city: string
  estimates: { projectType: string }[]
}) {
  const types = [...new Set(estimates.map((estimate) => estimate.projectType))]
  if (types.length === 0) return null
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="text-2xl">Cost pages for projects in {city}</h2>
      <ul className="mt-3 grid gap-2">
        {types.map((type) => {
          const project = projectMeta(type as Parameters<typeof projectMeta>[0])
          return (
            <li key={type}>
              <Link href={guidePath(project.type)} className="font-medium text-primary underline-offset-4 hover:underline">
                {cityCostAnchor(project.type)}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function NearbyCities({
  city,
  state,
  slug,
  locations,
}: {
  city: string
  state: string
  slug: string
  locations: { slug: string; city: string; state: string; count: number }[]
}) {
  const nearby = locations.filter((item) => item.state === state && item.slug !== slug && isIndexedLocation(item))
  if (nearby.length === 0) return null
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="text-2xl">Nearby</h2>
      <p className="mt-2 text-base leading-7">Other indexable cities in {state}.</p>
      <ul className="mt-3 grid gap-2">
        {nearby.map((item) => (
          <li key={item.slug}>
            <Link href={`/locations/${item.slug}`} className="font-medium text-primary underline-offset-4 hover:underline">
              Remodel estimates in {item.city}, {item.state}
            </Link>
          </li>
        ))}
      </ul>
      <p className="sr-only">Shown from {city}.</p>
    </section>
  )
}

/** Content that already exists in the repo: the factor, where it sits among the nine, and one list priced at the two ends. */
function RegionNotes(props: {
  city: string
  regionLabel: string
  multiplier: number
  example: { title: string; total: number } | null
}) {
  const sorted = [...regions].sort((a, b) => a.multiplier - b.multiplier)
  const low = sorted[0]
  const high = sorted[sorted.length - 1]
  const rank = sorted.findIndex((region) => region.multiplier === props.multiplier) + 1
  const national = props.example ? props.example.total / props.multiplier : 0
  return (
    <section className="mt-10 max-w-3xl">
      <h2 className="text-2xl">How the {props.regionLabel} factor works</h2>
      <p className="mt-3 text-base leading-7">
        Regional factors scale the whole material file for one of nine broad regions, from {low.multiplier.toFixed(2)}× to {high.multiplier.toFixed(2)}× the national price. {props.regionLabel} uses {props.multiplier.toFixed(2)}×, which puts it {rank <= 3 ? "near the low end" : rank >= 7 ? "near the high end" : "in the middle"} of the nine. A city page is a regional planning figure, not a quote for {props.city}.
      </p>
      {props.example ? (
        <p className="mt-3 text-base leading-7">
          Take the list for {props.example.title}: {formatMoney(props.example.total)} in materials here. The same list is about {formatMoney(national)} at the national file price,
          about {formatMoney(national * low.multiplier)} at the {low.label} factor ({low.multiplier.toFixed(2)}×), and about {formatMoney(national * high.multiplier)} at the {high.label} factor ({high.multiplier.toFixed(2)}×).
        </p>
      ) : null}
      <p className="mt-3 text-sm">
        <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/methodology">How we estimate</Link>
        {" · "}
        <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/tools/remodel-roi">Resale figures by region</Link>
      </p>
    </section>
  )
}
