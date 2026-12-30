import type { Metadata } from "next"
import Link from "next/link"
import { financingFaq } from "@/data/planning-copy"
import { toolCrumbs } from "@/data/resources/tool-nav"
import { Disclaimer } from "@/components/disclaimer"
import { FinancingCalculator } from "@/components/financing-calculator"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { RelatedTools } from "@/components/resources/related-tools"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { faqPageLd, webApplicationLd } from "@/lib/jsonld"
import { toolsShareImages } from "@/lib/share-image"

const title = "Home improvement and construction loan calculator"
const heading = "Loan calculator for home projects"
const description =
  "Estimate the monthly payment on a home improvement, renovation, addition or construction loan. You type the rate; nothing assumed and no lender referral."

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
      <main className="mx-auto grid min-w-0 max-w-[1280px] gap-8 px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageLd(financingFaq)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationLd({ name: title, description, href: "/tools/financing-calculator", updated: "December 14, 2026" })) }} />
        <ResourceCrumbs items={toolCrumbs(heading)} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">{heading}</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Turn a project cost into a monthly payment. You type the rate. The page does not assume one, and it does not send you to a lender.
          </p>
          <p className="mt-2 text-base text-muted-foreground">Updated December 14, 2026</p>
        </header>
        <FinancingCalculator mode="page" />
        <section id="home-improvement-loan" className="max-w-3xl">
          <h2 className="text-2xl">Home improvement loan calculator</h2>
          <p className="mt-3 text-base leading-7">
            A home improvement loan is borrowed money for a project, repaid in fixed monthly payments. Enter the project cost, any down payment, the rate your lender quotes, and the term. The result is the monthly payment, the total interest, and the total paid. The rate field starts blank on purpose: this page does not know today’s offers. Personal loans, home equity loans, HELOCs, cash-out refinances, and credit cards work differently. The notes in the calculator describe each and link to the Consumer Financial Protection Bureau.
          </p>
        </section>
        <section id="rehab-loan" className="max-w-3xl">
          <h2 className="text-2xl">Renovation and rehab loan calculator</h2>
          <p className="mt-3 text-base leading-7">
            “Rehab” and “renovation” loans pay for repairs or improvements, sometimes rolled into a mortgage. This calculator treats the amount you enter as a single fixed-rate loan. Program rules, limits, and fees for rehabilitation mortgages are set by the program and the lender, so confirm them before you rely on a payment. HUD publishes its 203(k) rehabilitation mortgage program page at{" "}
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="https://www.hud.gov/program_offices/housing/sfh/203k/203k--df" rel="noopener noreferrer">hud.gov</a>
            . The page text was not readable on December 14, 2026, so no program facts are quoted here.
          </p>
        </section>
        <section id="home-addition-loan" className="max-w-3xl">
          <h2 className="text-2xl">Home addition loan calculator</h2>
          <p className="mt-3 text-base leading-7">
            An addition usually costs more than a single room refresh, so the loan is larger and the term longer. Start from a cost range on the{" "}
            <Link href="/room-addition-cost" className="font-medium text-primary underline-offset-4 hover:underline">room addition cost</Link>
            {" "}page, add what you want to set aside for surprises, and enter the loan terms above. Terms of 120, 180, and 360 months change the payment a lot. Compare them. A kitchen is on{" "}
            <Link href="/kitchen-remodel-cost" className="font-medium text-primary underline-offset-4 hover:underline">kitchen remodel cost</Link>
            . Resale figures, separate from the payment, are on the{" "}
            <Link href="/tools/remodel-roi" className="font-medium text-primary underline-offset-4 hover:underline">remodel ROI</Link>
            {" "}page. A 3-ton heat pump replacement, with published ranges, is on{" "}
            <Link href="/guides/3-ton-heat-pump-replacement-cost" className="font-medium text-primary underline-offset-4 hover:underline">3 ton heat pump replacement cost</Link>
            . One 12x12 room addition is on{" "}
            <Link href="/guides/12x12-room-addition-cost" className="font-medium text-primary underline-offset-4 hover:underline">12x12 room addition cost</Link>
            .
          </p>
        </section>
        <section id="construction-loan" className="max-w-3xl">
          <h2 className="text-2xl">Construction loan calculator</h2>
          <p className="mt-3 text-base leading-7">
            A construction loan pays the builder in stages. The lender releases money as work is finished, and you usually pay interest only on what has been drawn. Use the construction mode above to see how the interest payment grows month by month, then compare it with the regular payment if the loan converts to a standard term. Draw schedules, fees, and conversion terms vary by lender. For how lenders disclose multiple-advance construction loans, see{" "}
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="https://www.consumerfinance.gov/rules-policy/regulations/1026/d/" rel="noopener noreferrer">Regulation Z, Appendix D (CFPB)</a>
            , read December 14, 2026. That appendix lets creditors estimate and disclose multiple-advance construction loans when advance amounts or timing are unknown at consummation, and the construction and permanent phases may be disclosed as separate transactions.
          </p>
        </section>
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
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}
