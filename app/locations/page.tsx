import Link from "next/link"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { PROJECT_PAGES_UPDATED } from "@/lib/dates"
import { listLocations } from "@/lib/estimates-store"
import { webPageLd } from "@/lib/jsonld"
import { isIndexedLocation } from "@/lib/location-index"

export const metadata = {
  title: "Estimates by location",
  description: "Remodel material estimates grouped by the city and state saved with each project.",
  alternates: { canonical: "/locations" },
}

export default async function LocationsPage() {
  let locations: Awaited<ReturnType<typeof listLocations>> = []
  let error = false
  try {
    locations = await listLocations()
  } catch {
    error = true
  }
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: "Estimates by location", path: "/locations", modified: PROJECT_PAGES_UPDATED })) }} />
        <h1 className="text-4xl">Estimates by location</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          City and state are optional. When someone includes them, the estimate is listed here and linked from the project page.
        </p>
        <p className="mt-3 max-w-2xl text-base leading-7">
          Planning a shop slab? See{" "}
          <Link href="/guides/40x60-concrete-slab-cost" className="font-medium text-primary underline-offset-4 hover:underline">
            40x60 concrete slab cost
          </Link>
          . Checking whether a retaining wall needs a permit? See the{" "}
          <Link href="/guides/retaining-wall-permit-guide" className="font-medium text-primary underline-offset-4 hover:underline">
            retaining wall permit guide
          </Link>
          .
        </p>
        {error ? <p className="mt-6 text-sm">The estimate library isn&apos;t available right now. Please try again later.</p> : null}
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => {
            const label = (
              <>
                <p className="font-display text-lg">{location.city}, {location.state}</p>
                <p className="text-sm text-muted-foreground">{location.count} estimate{location.count === 1 ? "" : "s"}</p>
              </>
            )
            return (
              <li key={location.slug}>
                {isIndexedLocation(location) ? (
                  <Link href={`/locations/${location.slug}`} className="block rounded-xl border border-border bg-card px-4 py-3 hover:border-primary/40">
                    {label}
                  </Link>
                ) : (
                  <div className="block rounded-xl border border-border bg-card px-4 py-3">{label}</div>
                )}
              </li>
            )
          })}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
