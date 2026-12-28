import type { Metadata } from "next"
import Link from "next/link"
import { CVV_SOURCE } from "@/data/cost-vs-value-2025"
import { NAR_SOURCE, narRecovery } from "@/data/nar-remodeling-2025"
import { remodelRoiFaq } from "@/data/planning-copy"
import { Disclaimer } from "@/components/disclaimer"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { RelatedTools } from "@/components/resources/related-tools"
import { RoiBrowser } from "@/components/roi-browser"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { formatRoiPercent } from "@/lib/remodel-roi"
import { toolCrumbs } from "@/data/resources/tool-nav"
import { faqPageLd, webApplicationLd } from "@/lib/jsonld"
import { CALCULATOR_LINKS_UPDATED } from "@/lib/dates"
import { toolsShareImages } from "@/lib/share-image"

const title = "Remodel resale value"
const description =
  "National and regional cost-recouped figures from the 2025 Cost vs. Value report, plus NAR recovery rates where that chart published them."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools/remodel-roi" },
  openGraph: { title, description, url: "/tools/remodel-roi", images: toolsShareImages },
}

export default function RemodelRoiPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-[1280px] gap-8 px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageLd(remodelRoiFaq)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationLd({ name: title, description, href: "/tools/remodel-roi", updated: CALCULATOR_LINKS_UPDATED })) }} />
        <ResourceCrumbs items={toolCrumbs(title)} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">What published reports say a remodel recoups</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Every dollar and percent below is copied from a named report. Projects this site cannot match to a category are left off the estimate pages rather than given a made-up rate. Cost recouped is not the same as what financing costs. See the{" "}
            <Link href="/tools/financing-calculator" className="font-medium text-primary underline-offset-4 hover:underline">home improvement loan calculator</Link>
            {" "}and the{" "}
            <Link href="/quote-checker" className="font-medium text-primary underline-offset-4 hover:underline">quote checker</Link>
            . A heat pump replacement is a different job from the HVAC conversion in the resale report; the published ranges are on{" "}
            <Link href="/guides/3-ton-heat-pump-replacement-cost" className="font-medium text-primary underline-offset-4 hover:underline">3 ton heat pump replacement cost</Link>
            .
          </p>
          <p className="mt-2 text-base text-muted-foreground">Updated {CALCULATOR_LINKS_UPDATED}</p>
        </header>
        <section className="max-w-3xl text-base leading-7">
          <h2 className="text-2xl">2025 Cost vs. Value</h2>
          <p className="mt-2">
            {CVV_SOURCE.name} compares a defined job cost with the value real estate professionals estimated that job would keep at resale. The edition is {CVV_SOURCE.publicationYear}, posted {CVV_SOURCE.published}. A 2026 edition was not on the public pages when these figures were retrieved on {CVV_SOURCE.retrieved}. City-level rows for 119 markets were not copied. For BuildItCost&apos;s own city pages, see{" "}
            <Link href="/locations" className="font-medium text-primary underline-offset-4 hover:underline">
              remodel estimates by location
            </Link>
            .{" "}
            <a className="underline underline-offset-4" href={CVV_SOURCE.url} rel="noopener noreferrer">
              National table
            </a>
            .
          </p>
        </section>
        <RoiBrowser />
        <section>
          <h2 className="text-2xl">2025 NAR recovery chart</h2>
          <p className="mt-2 max-w-3xl text-base leading-7">
            {NAR_SOURCE.name} ({NAR_SOURCE.published}) is a different survey. These are the recovery rates on its top-cost-recovery chart. Job-cost and resale dollar pairs from that PDF were not transcribed, so they are not shown.{" "}
            <a className="underline underline-offset-4" href={NAR_SOURCE.url} rel="noopener noreferrer">
              Report PDF
            </a>
            . Retrieved {NAR_SOURCE.retrieved}.
          </p>
          <ul className="mt-4 grid min-w-0 gap-2 sm:grid-cols-2">
            {narRecovery.map((row) => (
              <li key={row.id} className="min-w-0 rounded-xl border border-border bg-card px-4 py-3 text-base leading-6">
                <p className="font-medium">{row.label}</p>
                <p>{formatRoiPercent(row.costRecoveredPercent)} of project cost recovered, {NAR_SOURCE.publicationYear}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="max-w-3xl">
          <h2 className="text-2xl">Questions</h2>
          <div className="mt-3 grid gap-4">
            {remodelRoiFaq.map((item) => (
              <article key={item.question}>
                <h3 className="text-xl">{item.question}</h3>
                <p className="mt-1 text-base leading-7">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>
        <RelatedTools slug="remodel-roi" />
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}
