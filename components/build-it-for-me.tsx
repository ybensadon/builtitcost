import { QuoteForm } from "@/components/quote-form"
import type { ContractorResult } from "@/lib/contractors/types"

export function BuildItForMe({
  result,
  estimateSlug,
  projectType,
  zip,
  city,
  state,
}: {
  result: ContractorResult
  estimateSlug: string
  projectType: string
  zip: string
  city: string
  state: string
}) {
  return (
    <section id="build-it-for-me" className="no-print rounded-2xl border border-border bg-card p-4 sm:p-5">
      <p className="text-sm font-medium tracking-wide text-primary uppercase">Build it for me</p>
      <h2 className="mt-1 text-2xl">Contractors for this project</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        {result.configured
          ? "Listings below come from the configured directory for this trade and area. BuildItCost does not rank or endorse them."
          : "No contractor directory is connected. The slots below are placeholders so you can see where real listings will go. They are not businesses."}
      </p>
      {result.error ? <p className="mt-3 text-sm leading-6">{result.error}</p> : null}
      <ul className="mt-4 grid gap-3 lg:grid-cols-3">
        {result.listings.map((listing) => (
          <li
            key={listing.id}
            className={`rounded-xl border px-3 py-3 ${listing.placeholder ? "border-dashed border-border bg-muted/40" : "border-border"}`}
          >
            <p className="text-xs tracking-wide text-muted-foreground uppercase">
              {listing.placeholder ? "Placeholder" : listing.source === "google-places" ? "Google Places" : "Directory"}
            </p>
            <p className="mt-1 font-medium">{listing.name}</p>
            <p className="text-sm capitalize">{listing.trade}</p>
            <p className="text-sm text-muted-foreground">{listing.areaLabel}</p>
            {listing.rating != null ? (
              <p className="mt-1 text-sm">
                {listing.rating.toFixed(1)}
                {listing.reviewCount != null ? ` from ${listing.reviewCount} reviews` : ""}
              </p>
            ) : null}
            {listing.phone ? <p className="text-sm">{listing.phone}</p> : null}
            {listing.website ? (
              <a className="text-sm underline underline-offset-4" href={listing.website}>
                Website
              </a>
            ) : null}
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{listing.note}</p>
          </li>
        ))}
      </ul>
      {result.listings.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No listings to show.</p>
      ) : null}
      <div className="mt-6 max-w-xl">
        <h3 className="text-lg">Get quotes from local pros</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          The form stores your name and contact details with this estimate. They are not published on the page, and they are not emailed to anyone by BuildItCost.
        </p>
        <div className="mt-3">
          <QuoteForm estimateSlug={estimateSlug} projectType={projectType} zip={zip} city={city} state={state} />
        </div>
      </div>
    </section>
  )
}
