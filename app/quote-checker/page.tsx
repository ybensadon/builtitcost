import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { projectList } from "@/data/projects"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { Disclaimer } from "@/components/disclaimer"
import { FaqSection } from "@/components/faq-section"
import { QuoteChecker } from "@/components/quote-checker"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { PER_UNIT_RANGES } from "@/data/estimator/per-unit-ranges"
import { QUOTE_CHECKLIST, QUOTE_RED_FLAGS } from "@/lib/quote-check"
import { formatMoney } from "@/lib/format"
import { quoteCheckerFaqs } from "@/lib/quote-faq"
import { TOOLS_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"
import { defaultShareImages } from "@/lib/share-image"

const description =
  "Compare a contractor's total with a materials subtotal and a separate labor range. Free, nothing saved. An AI-assisted planning check, not an appraisal."

export const metadata: Metadata = {
  title: "Contractor quote checker for remodel bids",
  description,
  alternates: { canonical: "/quote-checker" },
  robots: { index: true, follow: true },
  openGraph: { title: "Contractor quote checker for remodel bids", description, url: "/quote-checker", images: defaultShareImages },
}

export default function QuoteCheckerPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const faqs = quoteCheckerFaqs()

  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-[1280px] gap-8 px-5 lg:px-10 py-10 [&>*]:min-w-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: "Check a contractor quote", path: "/quote-checker", modified: TOOLS_UPDATED })) }} />
        <div className="no-print">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Quote checker" }]} />
        </div>
        <header className="max-w-3xl">
          <h1 className="text-4xl leading-tight">Check a contractor quote</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Pick the project, the size, the city, and the finish. Type the total on the quote. The check uses the same materials estimate and labor range as a full estimate. It is a planning check, not an appraisal.
          </p>
        </header>
        <Suspense fallback={<p className="text-base text-muted-foreground">Opening the checker…</p>}>
          <CheckerForm searchParams={props.searchParams} />
        </Suspense>
        <QuoteComparison />
        <section className="max-w-3xl">
          <h2 className="text-2xl">Can I get builders&apos; quotes here?</h2>
          <p className="mt-3 text-base leading-7">
            No. BuildItCost does not collect quote requests or send your project to contractors. The checker tests a quote you already have. For a list of what a quote should itemize, see{" "}
            <Link href="/guides/how-to-read-a-quote" className="font-medium text-primary underline-offset-4 hover:underline">how to read a contractor quote</Link>
            . Defined words are in the{" "}
            <Link href="/guides/glossary" className="font-medium text-primary underline-offset-4 hover:underline">glossary</Link>
            , and the{" "}
            <Link href="/guides/checklists#quote-check" className="font-medium text-primary underline-offset-4 hover:underline">quote checklist</Link>
            {" "}is the short version.
          </p>
        </section>
        <section className="grid min-w-0 gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl">What a good quote should itemize</h2>
            <ul className="mt-3 grid gap-3">
              {QUOTE_CHECKLIST.map((item) => (
                <li key={item.title} className="rounded-lg border border-border bg-card px-3 py-2">
                  <p className="text-base font-medium">{item.title}</p>
                  <p className="mt-1 text-base leading-7 text-muted-foreground">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl">Red flags</h2>
            <ul className="mt-3 grid gap-3">
              {QUOTE_RED_FLAGS.map((item) => (
                <li key={item.title} className="rounded-lg border border-border bg-card px-3 py-2">
                  <p className="text-base font-medium">{item.title}</p>
                  <p className="mt-1 text-base leading-7 text-muted-foreground">{item.detail}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-base leading-7">
              The longer version is{" "}
              <Link href="/guides/how-to-read-a-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                How to read a contractor quote
              </Link>
              . By trade, see{" "}
              <Link href="/guides/what-to-look-for-in-an-hvac-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                what to look for in an HVAC quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-bathroom-remodel-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                what to look for in a bathroom remodel quote
              </Link>
              {", and "}
              <Link href="/guides/what-to-look-for-in-a-concrete-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                what to look for in a concrete quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-fence-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a fence quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-deck-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a deck quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-siding-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a siding quote
              </Link>
              {", and "}
              <Link href="/guides/what-to-look-for-in-a-painting-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a painting quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-an-electrical-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                an electrical quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-plumbing-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a plumbing quote
              </Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-drywall-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a drywall quote
              </Link>
              {", and "}
              <Link href="/guides/what-to-look-for-in-a-flooring-quote" className="font-medium text-primary underline-offset-4 hover:underline">
                a flooring quote
              </Link>
              .
            </p>
          </div>
        </section>
        <FaqSection title="Questions about this check" items={faqs} />
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}

function installed(job: string, key: string) {
  const row = PER_UNIT_RANGES.find((item) => item.job === job && item.key === key)
  if (!row?.installed) throw new Error(`Missing published range ${job}.${key}`)
  return row.installed
}

function moneySpan(low: number, high: number): string {
  return `${formatMoney(low)}–${formatMoney(high)}`
}

function QuoteComparison() {
  const lvp = installed("flooring", "lvp")
  const laminate = installed("flooring", "laminate")
  const shingles = installed("roofing", "asphalt-architectural")
  const walls = installed("painting", "12x12-walls")
  const full = installed("painting", "12x12-full")
  const floor = 400
  const roof = 2000
  return (
    <section className="max-w-3xl">
      <h2 className="text-2xl">How to compare a quote with a per-square-foot range</h2>
      <p className="mt-3 text-base leading-7">
        Most quotes are easier to check when you divide the total by the size of the job. Published installed ranges per unit give you something to divide against. These are published ranges, not BuildItCost quotes, and the checker above applies the same logic to your project.
      </p>
      <div className="mt-4 max-w-full overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <caption className="px-3 py-2 text-left text-muted-foreground">
            Arithmetic on published ranges. HomeGuide flooring installation cost, roof replacement cost, and cost to paint a room, all read December 13, 2026. Figures are taken from the estimator range table so they cannot drift.
          </caption>
          <thead className="bg-muted/70">
            <tr>
              <th className="px-3 py-2 font-medium">Job</th>
              <th className="px-3 py-2 font-medium">Published installed range</th>
              <th className="px-3 py-2 font-medium">Worked size</th>
              <th className="px-3 py-2 font-medium">Range for that size (arithmetic)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border">
              <td className="px-3 py-3">Flooring, luxury vinyl plank</td>
              <td className="px-3 py-3">{moneySpan(lvp.low, lvp.high)} per sq ft</td>
              <td className="px-3 py-3">{floor} sq ft</td>
              <td className="px-3 py-3">{moneySpan(lvp.low * floor, lvp.high * floor)}</td>
            </tr>
            <tr className="border-t border-border">
              <td className="px-3 py-3">Flooring, laminate</td>
              <td className="px-3 py-3">{moneySpan(laminate.low, laminate.high)} per sq ft</td>
              <td className="px-3 py-3">{floor} sq ft</td>
              <td className="px-3 py-3">{moneySpan(laminate.low * floor, laminate.high * floor)}</td>
            </tr>
            <tr className="border-t border-border">
              <td className="px-3 py-3">Roofing, architectural shingles</td>
              <td className="px-3 py-3">{moneySpan(shingles.low, shingles.high)} per sq ft of roof</td>
              <td className="px-3 py-3">{roof.toLocaleString("en-US")} sq ft of roof</td>
              <td className="px-3 py-3">{moneySpan(shingles.low * roof, shingles.high * roof)}</td>
            </tr>
            <tr className="border-t border-border">
              <td className="px-3 py-3">Interior painting, 12×12 ft room</td>
              <td className="px-3 py-3">{moneySpan(walls.low, walls.high)} walls only; {moneySpan(full.low, full.high)} walls, trim and ceiling</td>
              <td className="px-3 py-3">one room</td>
              <td className="px-3 py-3">as published</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-base leading-7">
        A quote far above or below the range is not wrong by itself. It is a reason to ask what is in it: tear-off, underlayment, trim, permits, minimum charges. The same check, for a job you measure, is on{" "}
        <Link href="/roofing-cost" className="font-medium text-primary underline-offset-4 hover:underline">roofing cost</Link>
        {", "}
        <Link href="/flooring-cost" className="font-medium text-primary underline-offset-4 hover:underline">flooring cost</Link>
        {", and "}
        <Link href="/interior-painting-cost" className="font-medium text-primary underline-offset-4 hover:underline">interior painting cost</Link>
        . How the price file is built is on <Link href="/methodology" className="font-medium text-primary underline-offset-4 hover:underline">the methodology page</Link>.
      </p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Ranges marked “published” are copied from the named source on the date shown. Any figure BuildItCost calculates is an AI-assisted planning estimate, not a quote.
      </p>
    </section>
  )
}

async function CheckerForm({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const typeParam = typeof params.type === "string" ? params.type : ""
  const initialType = projectList.some((project) => project.type === typeParam) ? typeParam : "kitchen"
  return <QuoteChecker initialType={initialType} />
}
