import type { Metadata } from "next"
import { financingFaq } from "@/data/planning-copy"
import { toolCrumbs } from "@/data/resources/tool-nav"
import { Disclaimer } from "@/components/disclaimer"
import { FinancingCalculator } from "@/components/financing-calculator"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { RelatedTools } from "@/components/resources/related-tools"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { faqPageLd, webApplicationLd } from "@/lib/jsonld"
import { CALCULATOR_LINKS_UPDATED } from "@/lib/dates"
import { siteUrl } from "@/lib/site"
import { toolsShareImages } from "@/lib/share-image"

const title = "Financing calculator"
const description =
  "Estimate a fixed monthly payment, total interest, and total paid from a project cost, down payment, rate you enter, and term. No lender referral."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/financing-calculator" },
  openGraph: { title, description, url: "/tools/financing-calculator", images: toolsShareImages },
}

export default function FinancingCalculatorPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-6xl gap-8 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageLd(financingFaq)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationLd({ name: title, description, href: "/tools/financing-calculator", updated: CALCULATOR_LINKS_UPDATED })) }} />
        <ResourceCrumbs items={toolCrumbs(title)} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">Financing calculator</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Turn a project cost into a monthly payment. You type the rate. The page does not assume one, and it does not send you to a lender.
          </p>
          <p className="mt-2 text-base text-muted-foreground">Updated {CALCULATOR_LINKS_UPDATED}</p>
        </header>
        <FinancingCalculator mode="page" />
        <section className="max-w-3xl">
          <h2 className="text-2xl">Questions</h2>
          <div className="mt-3 grid gap-4">
            {financingFaq.map((item) => (
              <article key={item.question}>
                <h3 className="text-xl">{item.question}</h3>
                <p className="mt-1 text-base leading-7">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
        <RelatedTools slug="financing-calculator" />
        <p className="text-base text-muted-foreground">Canonical: {siteUrl()}/tools/financing-calculator</p>
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}
