import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { projectList } from "@/data/projects"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { Disclaimer } from "@/components/disclaimer"
import { FaqSection } from "@/components/faq-section"
import { QuoteChecker } from "@/components/quote-checker"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { QUOTE_CHECKLIST, QUOTE_RED_FLAGS } from "@/lib/quote-check"
import { quoteCheckerFaqs } from "@/lib/quote-faq"
import { defaultShareImages } from "@/lib/share-image"

const description =
  "Compare a contractor's quote with a materials subtotal and a separate labor range from the dated price file. A planning check, not an appraisal. Nothing you type is stored."

export const metadata: Metadata = {
  title: "Quote checker",
  description,
  alternates: { canonical: "/quote-checker" },
  robots: { index: true, follow: true },
  openGraph: { title: "Quote checker", description, url: "/quote-checker", images: defaultShareImages },
}

export default function QuoteCheckerPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const faqs = quoteCheckerFaqs()

  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-[1280px] gap-8 px-5 lg:px-10 py-10 [&>*]:min-w-0">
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
