import type { Metadata } from "next"
import { InfoPage, MailLink } from "@/components/info-page"
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site"
import { defaultShareImages } from "@/lib/share-image"

const description =
  "Who runs BuildItCost, how its AI-assisted material lists and planning prices are made, and where the numbers come from. Corrections go to info@builditcost.com."

export const metadata: Metadata = {
  title: "About BuildItCost",
  description,
  alternates: { canonical: "/about" },
  openGraph: { title: "About BuildItCost", description, url: "/about", images: defaultShareImages },
}

export default function AboutPage() {
  return (
    <InfoPage title={`Who's behind ${SITE_NAME}`} crumb="About" path="/about">
      <p>
        {SITE_NAME} is built and run by {OWNER_NAME}
      </p>
      <p>
        <strong>What the site does.</strong> You pick a project, a size, and a city. The site uses AI tools to count each material, add a waste allowance, round up to whole boxes, sheets, or bags, and price each line from a dated price file. Labor is a separate range and is never folded into the materials total. The result is a shopping list you can take to a store or compare with a bid.
      </p>
      <p>
        <strong>A growing library.</strong> The site generates estimates with those same tools and keeps them for other visitors to use, including projects visitors create. That library is the starting point for a similar job, not a quote.
      </p>
      <p>
        <strong>Where the numbers come from.</strong> The price file, labor ranges, and regional factors are AI-assisted planning figures dated November 2026. Guides summarize public cost pages and manufacturer data sheets, and each guide names its sources and the date they were read. When a page cites a source, the figures are checked against that source. Confirm materials and labor with a local contractor or supplier before you buy or sign. The <a className="font-medium text-primary underline-offset-4 hover:underline" href="/methodology">methodology page</a> shows the arithmetic and the sources.
      </p>
      <p>
        <strong>What this is not.</strong> Nobody at {SITE_NAME} has surveyed contractors, collected bids, or priced these jobs at a supplier. Prices change.
      </p>
      <p>
        <strong>Corrections.</strong> If a number or a statement is wrong, write to <MailLink email={CONTACT_EMAIL} />. We fix the page and change its date.
      </p>
    </InfoPage>
  )
}
