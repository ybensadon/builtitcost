import type { Metadata } from "next"
import Link from "next/link"
import { InfoPage, MailLink } from "@/components/info-page"
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site"
import { defaultShareImages } from "@/lib/share-image"

const description =
  "The BuildItCost lists are planning estimates, not bids or quotes. Confirm costs, codes, and permits locally. Terms of use and contact: info@builditcost.com."

export const metadata: Metadata = {
  title: "Terms of use",
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of use", description, url: "/terms", images: defaultShareImages },
}

export default function TermsPage() {
  return (
    <InfoPage title="Terms of use" crumb="Terms" path="/terms" lede={`By using ${SITE_NAME} you agree to the points below. They are short on purpose.`}>
      <h2>Planning estimates, not bids</h2>
      <p>
        Every list, price, labor range, and regional factor on this site is an AI-assisted planning figure. None of it is a bid, a quote, a supplier price, or professional advice. Prices change, and your local price will differ.
      </p>
      <h2>Confirm locally</h2>
      <p>
        Confirm costs with a local supplier or contractor, and confirm code, structural, and permit questions with your local authority and licensed trades. Framing, footing, and span rules on this site are planning assumptions, not an engineered design.
      </p>
      <h2>Projects you publish</h2>
      <ul>
        <li>Projects you publish from the workspace may be kept for other visitors to use as a starting point. Do not put names, phone numbers, email addresses, or links in a project.</li>
        <li>Some projects are saved as private. A private project can be opened by anyone with its link, but it is not listed or indexed.</li>
        <li>We can decline to publish, unpublish, or delete a project that looks like spam, a test, or abuse.</li>
        <li>You can delete a photo you uploaded from the browser you uploaded it with.</li>
      </ul>
      <h2>No warranty</h2>
      <p>
        The site is provided as is. {SITE_NAME} is not responsible for decisions or purchases made from its figures.
      </p>
      <h2>Contact</h2>
      <p>
        Questions or corrections: <MailLink email={CONTACT_EMAIL} />. See also the <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/privacy">privacy page</Link>.
      </p>
    </InfoPage>
  )
}
