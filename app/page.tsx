import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { samples } from "@/data/samples"
import { PRICING_ASSUMPTIONS, PRICE_AS_OF } from "@/data/prices"
import { projectList } from "@/data/projects"
import { Disclaimer } from "@/components/disclaimer"
import { FaqSection } from "@/components/faq-section"
import { QuickTakeoff } from "@/components/quick-takeoff"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { EstimateCards } from "@/components/estimate-cards"
import { buildSlug } from "@/lib/content"
import { computeEstimate, createInput } from "@/lib/estimate"
import { homeFaqs } from "@/lib/home-faq"
import { formatMoney } from "@/lib/format"
import { listEstimates } from "@/lib/estimates-store"

const headline = "Count the materials before you spend a dime."
const description =
  "Pick a project, enter the size and a city, and get a materials list with waste and a planning price from our dated price file, adjusted for your region. Free, no account."

export const metadata: Metadata = {
  title: { absolute: `${headline} · BuildItCost` },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: headline,
    description,
    url: "/",
  },
}

function sampleKitchenHref(): string {
  const sample = samples.find((item) => item.shortId === "b3n8q")
  if (!sample) return "/kitchen-remodel-cost"
  const input = createInput(sample.projectType, {
    tier: sample.tier,
    lengthFt: sample.lengthFt,
    widthFt: sample.widthFt,
    heightFt: sample.heightFt,
    city: sample.city,
    state: sample.state,
    regionId: sample.regionId,
    zip: sample.zip,
    includeIsland: sample.includeIsland,
    useSketch: true,
  })
  return `/estimates/${buildSlug(input, computeEstimate(input).floorArea, sample.shortId)}`
}

export default function HomePage() {
  const faqs = homeFaqs()
  const kitchenHref = sampleKitchenHref()

  return (
    <>
      <SiteHeader />
      <main className="min-w-0">
        <section className="mx-auto grid min-w-0 max-w-6xl items-start gap-10 px-4 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
          <div className="min-w-0">
            <p className="max-w-xl text-sm font-medium tracking-[0.16em] text-primary uppercase">
              Pre-construction planning · {PRICE_AS_OF}
            </p>
            <h1 className="mt-3 max-w-xl text-4xl leading-[1.05] sm:text-5xl">
              {headline}
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-8 text-muted-foreground">
              Pick a project, enter the size and a city, and get a materials list with waste and a planning price from our dated price file, adjusted for your region. Free, no account.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/workspace" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground">
                Start a takeoff
              </Link>
              <Link href={kitchenHref} className="inline-flex h-11 items-center rounded-lg border border-border bg-card px-4 text-base font-medium">
                See a sample kitchen
              </Link>
            </div>
          </div>
          <QuickTakeoff />
        </section>

        <section className="border-y border-border bg-[#f1f2f0]">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-4">
            {[
              ["Sketch", "Draw rooms on a one-foot grid, or type the dimensions. Doors and windows come out of the wall area."],
              ["Takeoff", "Boxes, sheets, gallons, boards, and bags, with a waste factor and a line total that updates as you edit."],
              ["Preview", "Orbit a simple room and try floor, wall, and cabinet finishes. The colors do not change the price."],
              ["Publish", "Save a public page with the quantities, the plan, and a link someone else can copy."],
            ].map(([title, copy]) => (
              <div key={title}>
                <h2 className="text-xl">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12">
          <FaqSection title="What people ask first" items={faqs} />
        </section>

        <section id="guides" className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="text-3xl">Project types</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Each guide explains what the takeoff counts. The ranges below are material subtotals at the national average for a typical size.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {projectList.map((project) => {
              const size = project.typical[1]
              const mid = computeEstimate(
                createInput(project.type, {
                  useSketch: false,
                  lengthFt: size.length,
                  widthFt: size.width,
                  tier: "midrange",
                  regionId: "national",
                }),
              )
              return (
                <article key={project.type} className="rounded-2xl border border-border bg-card p-4">
                  <h3 className="text-xl">{project.name}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{project.lede}</p>
                  <p className="mt-3 text-sm">
                    About {formatMoney(mid.materialTotal)} in materials for {size.label.toLowerCase()}, mid-range.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <Link className="font-medium text-primary underline-offset-4 hover:underline" href={`/workspace?type=${project.type}`}>
                      Start this project
                    </Link>
                    <Link className="underline-offset-4 hover:underline" href={`/${project.guideSlug}`}>
                      Cost guide
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="text-3xl">Published estimates</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            These pages are anonymous planning examples. Open one, then customize it.
          </p>
          <Suspense fallback={<p className="mt-4 text-sm text-muted-foreground">Loading estimates…</p>}>
            <Featured />
          </Suspense>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-14">
          <h2 className="text-2xl">Pricing assumptions</h2>
          <p className="mt-2 text-sm text-muted-foreground">File dated {PRICE_AS_OF}. Edit <code>data/prices.ts</code> to change them.</p>
          <ul className="mt-4 grid gap-2 text-sm leading-6">
            {PRICING_ASSUMPTIONS.map((item) => (
              <li key={item} className="rounded-lg border border-border bg-card px-3 py-2">{item}</li>
            ))}
          </ul>
          <div className="mt-6 max-w-3xl">
            <Disclaimer />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

async function Featured() {
  let estimates: Awaited<ReturnType<typeof listEstimates>> | null = null
  let failed = false
  try {
    estimates = await listEstimates({ indexableOnly: true, take: 6 })
  } catch {
    failed = true
  }
  if (failed || !estimates) {
    return <p className="mt-4 text-sm text-muted-foreground">The estimate library is not available yet. Run npm run db:setup, then refresh.</p>
  }
  if (estimates.length === 0) {
    return <p className="mt-4 text-sm text-muted-foreground">No published estimates yet. Run npm run db:setup to load the samples.</p>
  }
  return (
    <div className="mt-4">
      <EstimateCards estimates={estimates} />
    </div>
  )
}
