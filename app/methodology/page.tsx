import type { Metadata } from "next"
import Link from "next/link"
import { sources } from "@/data/resources/sources"
import { PRICE_AS_OF } from "@/data/prices"
import { Disclaimer } from "@/components/disclaimer"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { SITE_PAGES_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"
import { regions } from "@/lib/regions"
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site"
import { methodologyShareImages } from "@/lib/share-image"

const description =
  "How BuildItCost turns a measurement into yards, bags, and a material price, and which public pages the guide ranges were read from on November 30, 2026."

export const metadata: Metadata = {
  title: "How we estimate",
  description,
  alternates: { canonical: "/methodology" },
  openGraph: { title: "How we estimate", description, url: "/methodology", images: methodologyShareImages },
}

export default function MethodologyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-3xl gap-6 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: `How ${SITE_NAME} estimates`, path: "/methodology", modified: SITE_PAGES_UPDATED })) }} />
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { href: "/guides", label: "Guides" }, { label: "Methodology" }]} />
        <header>
          <h1 className="text-4xl">How {SITE_NAME} estimates</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            An estimate page is a materials list: measured quantities, a waste factor, packages rounded up, and a labor range that is never folded into the material total.
          </p>
        </header>
        <section className="grid gap-3 text-base leading-7">
          <h2 className="text-2xl">Volume</h2>
          <p>Length times width times thickness, with thickness converted to feet, then divided by 27, is a cubic yard. The same divisor is 324 when the depth stays in inches: square feet times inches, divided by 324. UF/IFAS uses that form for mulch. The calculators and the slab materials list use it for concrete and gravel.</p>
          <h2 className="text-2xl">Bags</h2>
          <p>Bag counts use QUIKRETE Concrete Mix No. 1101, revised October 2022: about 0.30 cubic feet for 40 lb, 0.45 for 60 lb, and 0.60 for 80 lb. Waste is applied first. Any remainder rounds up to a whole bag. The deck and fence materials lists use that 0.60 cubic foot yield as well.</p>
          <h2 className="text-2xl">Packages</h2>
          <p>Tile boxes, drywall sheets, and paint gallons round up the same way. Thinset and grout follow Custom’s coverage charts. Joint compound follows USG’s 10 gallons per 1,000 square feet. Paint coverage starts from Sherwin-Williams SuperPaint’s 350–400 square feet per gallon. Where a chart prints a range, the tool shows both ends.</p>
          <h2 className="text-2xl">Prices</h2>
          <p>The material file, the labor ranges, and the regional factors are AI-assisted planning figures dated {PRICE_AS_OF}. They are generated with AI tools and checked against the published sources a page cites. They are not a contractor bid, a supplier quote, or a live market survey.</p>
          <p>Dollar ranges in the guides are copied from public pages fetched while those articles were written. If two of those pages disagree, the article prints both and names them. A figure that could not be checked was left out.</p>
          <p>Unit prices are shown rounded to the nearest dollar, or the nearest 50 cents on cheaper items, because cents would suggest precision the file does not have. Line totals are calculated from the unrounded price. Treat every figure as a planning number, and confirm materials and labor with a local supplier or contractor before you buy or sign.</p>
          <h2 className="text-2xl">Labor</h2>
          <p>The installed total is materials plus labor. Where a cited labor band uses the same unit as the estimate and is narrower than, or equal to, the planning band on every tier, the estimate uses that cited band and names the source. Wood fence labor is $15 to $20 per linear foot from HomeGuide&apos;s wood fence guide (published December 22, 2025, read December 31, 2026), the privacy-fence column for fences up to 6 feet. Concrete slab labor is $3 to $5 per square foot from HomeGuide&apos;s concrete slab guide (published February 3, 2026, read December 31, 2026), including the forms. Paver patio labor is $6 to $10 per square foot from HomeGuide&apos;s patio guide (published December 23, 2025, read December 31, 2026). Other project types still use a per-unit planning range by quality level. If a range ever differs from a cited figure, the page says so and names the figure.</p>
          <h2 className="text-2xl">Quartz countertops</h2>
          <p>Two price lines cover quartz. Kitchen remodels use a countertop allowance of $78 per square foot at mid-range. The countertop-replacement project uses shop-fabricated quartz at $92, and its line includes standard fabrication and a sink cutout, with installation labor kept separate. Premium quartz is capped at $125 per square foot on both lines, so that even with the highest regional factor (1.34×) the unit price stays under $170, the top of HomeGuide&apos;s materials range for quartz (read December 1, 2026).</p>
          <h2 className="text-2xl">Regional factors</h2>
          <p>Regional factors scale the whole material file for one of nine broad regions, from 0.90× to 1.34× the national price. These factors are AI-assisted planning figures, not a published cost index and not a local price. A city page is a regional planning figure, not a quote for that city. The city pages that are published are listed under <Link href="/locations" className="font-medium text-primary underline-offset-4 hover:underline">estimates by city</Link>.</p>
          <ul className="grid gap-1 pl-5">
            {regions.map((region) => (
              <li key={region.id} className="list-disc">{region.label}: {region.multiplier.toFixed(2)}×</li>
            ))}
          </ul>
          <h2 className="text-2xl">The library</h2>
          <p>The estimates in the library were generated with these same tools from the sizes and cities shown on each page. Projects visitors publish are kept for other visitors only when they pass a quality check; thin, duplicate, or test projects stay private and are not listed or indexed. Corrections go to <a className="underline-offset-4 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
          <h2 className="text-2xl">What a page will not do</h2>
          <p>There is no form here that sends your name, email, or phone to a contractor marketplace. Contractor names, when a published estimate shows them, use the directory already built into the site.</p>
          <p>The framing rules (joists at 16 inches, a 25 inch counter, an 8 foot fence bay) are planning assumptions. They are not an engineered design and they are not a permit drawing. Local frost depth, height limits, and setbacks win.</p>
        </section>
        <section>
          <h2 className="text-2xl">Sources read for the guides</h2>
          <ul className="mt-3 grid gap-2 text-base leading-7">
            {sources.map((source) => (
              <li key={source.id}>
                <a href={source.url} rel="noopener noreferrer" className="underline-offset-4 hover:underline">{source.name}</a>
                <span className="text-muted-foreground"> — {source.published}. Read {source.accessed}.</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-base">
            <Link href="/guides" className="font-medium text-primary underline-offset-4 hover:underline">Back to guides</Link>
          </p>
        </section>
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}
