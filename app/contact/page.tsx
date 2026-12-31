import type { Metadata } from "next"
import { InfoPage, MailLink } from "@/components/info-page"
import { CONTACT_EMAIL } from "@/lib/site"
import { defaultShareImages } from "@/lib/share-image"

const description = "Questions or corrections about a BuildItCost estimate, guide, or calculator: write to info@builditcost.com."

export const metadata: Metadata = {
  title: "Contact BuildItCost",
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact BuildItCost", description, url: "/contact", images: defaultShareImages },
}

export default function ContactPage() {
  return (
    <InfoPage title="Contact" crumb="Contact" path="/contact" showDisclaimer={false}>
      <p>
        Questions or corrections: <MailLink email={CONTACT_EMAIL} />.
      </p>
      <p>
        If you are reporting a wrong number, include the page address and what you expected to see. The page is fixed and its date is changed.
      </p>
    </InfoPage>
  )
}
