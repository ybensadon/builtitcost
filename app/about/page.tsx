import type { Metadata } from "next"
import { InfoPage, MailLink } from "@/components/info-page"
import { CONTACT_EMAIL, OWNER_NAME, SITE_NAME } from "@/lib/site"
import { defaultShareImages } from "@/lib/share-image"

const description =
  "Who runs BuildItCost, how its plans and prices are made, and where the numbers come from. Corrections go to info@builditcost.com."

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
        <strong>What the site does.</strong> You pick a project, a size and a city to plan before you spend. BuildItCost uses AI tools and a dated price file to estimate materials and labor, and links to guides that compare different approaches. Keep the plan for yourself, or use it later to compare a quote.
      </p>
      <p>
        <strong>A growing library.</strong> The site generates estimates with those same tools and keeps them for other visitors to use, including projects visitors create. That library is the starting point for a similar job, not a quote.
      </p>
      <p>
        <strong>Where the numbers come from.</strong> BuildItCost builds planning estimates from sourced material prices and published wage and price data. AI-assisted tools combine those figures into a planning estimate for your project, so you can plan before getting quotes. Guides name the public sources behind third-party figures, and the <a className="font-medium text-primary underline-offset-4 hover:underline" href="/methodology">methodology page</a> shows the arithmetic.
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
