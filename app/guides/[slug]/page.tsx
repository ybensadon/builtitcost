import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { projectLinkLabel } from "@/data/projects"
import { costHubsForGuide, getGuide, guideList } from "@/data/resources"
import { GUIDE_LINK_NOTES } from "@/data/resources/link-notes"
import { sourceById } from "@/data/resources/sources"
import { getTool } from "@/data/resources/tools"
import { unsplashPhotos } from "@/data/photos"
import { UnsplashPhoto } from "@/components/unsplash-photo"
import { CreatedDate } from "@/components/created-date"
import { Disclaimer } from "@/components/disclaimer"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { RelatedProjects } from "@/components/resources/related-projects"
import { ContentBlocks } from "@/components/resources/blocks"
import { RichText } from "@/components/resources/rich-text"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { toIsoDate } from "@/lib/dates"
import { organizationNode, reportDatasetNode } from "@/lib/jsonld"
import { pageCreatedIso } from "@/lib/page-dates"
import { siteUrl } from "@/lib/site"
import { guidesShareImages } from "@/lib/share-image"
import { OPTIONS_HREF, optionsHrefFor } from "@/lib/options"
import { computeEstimate } from "@/lib/estimate"
import { formatMoney } from "@/lib/format"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import { inputFromSearchParams } from "@/lib/planning"

const REPORT_SLUG = "home-project-cost-report"

/** City-page links. Rich-text tokens cannot emit /locations hrefs, so these stay JSX. */
const GUIDE_LOCATION_LINKS: Record<string, { before: string; href: string; label: string }> = {
  "1000-sq-ft-basement-finishing-cost": {
    before: "Grand Rapids searches for basement remodel cost land on ",
    href: "/locations/grand-rapids-mi",
    label: "basement finishing estimates in Grand Rapids",
  },
  "drywall-cost-and-quantities": {
    before: "A Midwest example priced with the regional factor is ",
    href: "/locations/st-louis-mo",
    label: "the St. Louis drywall estimate page",
  },
  "lvp-vs-laminate-vs-hardwood": {
    before: "A laundry room refresh priced for Green Bay is on ",
    href: "/locations/green-bay-wi",
    label: "Green Bay remodel estimates",
  },
  "countertop-cost-by-material": {
    before: "A butcher-block countertop priced with the Northeast factor is on ",
    href: "/locations/providence-ri",
    label: "countertop estimates in Providence",
  },
  "wood-vs-composite-deck": {
    before: "Composite deck board replacement priced for Virginia Beach is on ",
    href: "/locations/virginia-beach-va",
    label: "deck board estimates for Virginia Beach",
  },
  "40x60-concrete-slab-cost": {
    before: "City pages that apply a regional factor to a published estimate are listed on ",
    href: "/locations",
    label: "remodel estimates by location",
  },
  "12x12-paver-patio-cost": {
    before: "A West Coast example priced with the regional factor is ",
    href: "/locations/los-angeles-ca",
    label: "Los Angeles remodel estimates",
  },
  "cost-to-drywall-a-12x12-room": {
    before: "A Midwest example priced with the regional factor is ",
    href: "/locations/st-louis-mo",
    label: "the St. Louis drywall estimate page",
  },
  "3-ton-heat-pump-replacement-cost": {
    before: "A Central Valley example priced with the regional factor is ",
    href: "/locations/fresno-ca",
    label: "Fresno remodel estimates",
  },
  "tub-to-shower-conversion-cost": {
    before: "A Northeast example priced with the regional factor is ",
    href: "/locations/providence-ri",
    label: "Providence remodel estimates",
  },
  "cost-to-add-a-bathroom-in-basement": {
    before: "Grand Rapids searches for basement remodel cost land on ",
    href: "/locations/grand-rapids-mi",
    label: "basement finishing estimates in Grand Rapids",
  },
  "what-to-look-for-in-a-deck-quote": {
    before: "Deck estimates priced for Virginia Beach are on ",
    href: "/locations/virginia-beach-va",
    label: "deck board estimates for Virginia Beach",
  },
  "retaining-wall-permit-guide": {
    before: "City pages that apply a regional factor to a published estimate are listed on ",
    href: "/locations",
    label: "remodel estimates by location",
  },
  "cost-to-carpet-a-12x12-room": {
    before: "A Midwest example priced with the regional factor is ",
    href: "/locations/green-bay-wi",
    label: "Green Bay remodel estimates",
  },
  "gutter-cost-2000-sq-ft-house": {
    before: "A Central Valley example priced with the regional factor is ",
    href: "/locations/fresno-ca",
    label: "Fresno remodel estimates",
  },
  "12x12-room-addition-cost": {
    before: "For local prices, see ",
    href: "/locations/grand-rapids-mi",
    label: "Grand Rapids remodel estimates",
  },
  "500-sq-ft-tile-floor-cost": {
    before: "A Texas example priced with the regional factor is ",
    href: "/locations/dallas-tx",
    label: "Dallas remodel estimates",
  },
  "what-to-look-for-in-a-drywall-quote": {
    before: "A Midwest example priced with the regional factor is ",
    href: "/locations/st-louis-mo",
    label: "the St. Louis drywall estimate page",
  },
  "what-to-look-for-in-a-flooring-quote": {
    before: "A Texas example priced with the regional factor is ",
    href: "/locations/dallas-tx",
    label: "Dallas remodel estimates",
  },
  "quartz-vs-granite-cost": {
    before: "A Northeast example priced with the regional factor is ",
    href: "/locations/providence-ri",
    label: "Providence remodel estimates",
  },
  "deck-permit-guide": {
    before: "Deck estimates priced for Virginia Beach are on ",
    href: "/locations/virginia-beach-va",
    label: "deck board estimates for Virginia Beach",
  },
}

/** Sample-job guides: one-click link that opens the matching estimator prefilled for the sample size. */
const SAMPLE_JOB_ESTIMATOR: Record<string, string> = {
  "12x16-deck-cost": "/workspace?type=deck&length=16&width=12&height=3&tier=midrange",
  "roof-replacement-cost-2000-sq-ft": "/roofing-cost?size=2000",
  "10x10-kitchen-remodel-cost": "/workspace?type=kitchen&length=10&width=10",
  "1000-sq-ft-basement-finishing-cost": "/workspace?type=basement&length=40&width=25&floor=lvp",
  "1000-sq-ft-lvp-flooring-cost": "/flooring-cost?size=1000&mat=lvp&removal=carpet",
  "1500-sq-ft-interior-painting-cost":
    "/interior-painting-cost?rooms=living-room@20x20,living-room@20x20,living-room@20x20,dining-hallway@20x15",
  "20x20-concrete-slab-cost": "/workspace?type=concrete&length=20&width=20&variant=slab-4",
  "10-window-replacement-cost": "/workspace?type=windows&length=40&width=8&variant=dh",
  "what-to-look-for-in-a-concrete-quote": "/workspace?type=concrete&length=20&width=20&variant=slab-4",
  "40x60-concrete-slab-cost": "/workspace?type=concrete&length=40&width=60&variant=slab-6",
  "12x12-paver-patio-cost": "/workspace?type=patio&length=12&width=12",
  "cost-to-drywall-a-12x12-room": "/workspace?type=drywall&length=12&width=12&height=8",
  "3-ton-heat-pump-replacement-cost": "/guides/hvac-replacement-cost-by-system",
  "tub-to-shower-conversion-cost": "/workspace?type=bathroom&length=5&width=8&fixture=walk-in-shower",
  "12x16-shed-cost": "/workspace?type=shed&length=12&width=16",
  "cost-to-add-a-bathroom-in-basement": "/workspace?type=basement&length=8&width=8",
  "cost-to-carpet-a-12x12-room": "/flooring-cost?size=144&mat=carpet",
  "gutter-cost-2000-sq-ft-house": "/workspace?type=gutters&length=90&width=28&height=10&variant=aluminum",
  "2000-sq-ft-exterior-painting-cost": "/tools/paint-calculator",
  "24x24-garage-cost": "/workspace?type=concrete&length=24&width=24&variant=slab-4",
  "200-ft-chain-link-fence-cost": "/workspace?type=fence&length=200&width=4&height=4&variant=pt-picket",
  "12x12-room-addition-cost": "/workspace?type=addition&length=12&width=12&height=8",
  "500-sq-ft-tile-floor-cost": "/flooring-cost?size=500&mat=tile",
  "quartz-vs-granite-cost": "/workspace?type=counters&length=12&width=14&variant=quartz",
  "deck-permit-guide": "/workspace?type=deck&length=16&width=12&height=3&tier=midrange",
  "what-to-look-for-in-a-retaining-wall-quote": "/workspace?type=retaining&length=40&width=3&tier=midrange",
  "concrete-cost-per-yard": "/workspace?type=concrete&length=20&width=20&variant=slab-4",
}

const QUOTE_CHECK_GUIDES = new Set(["200-amp-panel-upgrade-cost", "1000-sq-ft-attic-insulation-cost"])

export function generateStaticParams() {
  return guideList.map((guide) => ({ slug: guide.slug }))
}


export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  const guide = getGuide(slug)
  if (!guide) notFound()
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: { title: guide.title, description: guide.description, url: `/guides/${guide.slug}`, type: "article", images: guidesShareImages },
  }
}

export default async function GuidePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const guide = getGuide(slug)
  if (!guide) notFound()
  const heading = guide.h1 ?? guide.title
  const tools = guide.toolSlugs.map((item) => getTool(item)).filter((tool) => tool != null)
  const related = guide.related.map((item) => getGuide(item)).filter((item) => item != null)
  const hubs = costHubsForGuide(guide)
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/guides", label: "Guides" },
    { label: heading },
  ]
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: heading,
        description: guide.description,
        datePublished: pageCreatedIso(`/guides/${guide.slug}`),
        dateModified: toIsoDate(guide.updated),
        author: organizationNode(),
        publisher: organizationNode(),
        mainEntityOfPage: `${siteUrl()}/guides/${guide.slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
      ...(guide.slug === REPORT_SLUG ? [reportDatasetNode(guide)] : []),
    ],
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-[1280px] gap-8 px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ResourceCrumbs items={crumbs} />
        {guide.slug === "plan-a-wood-fence" ? (
          <div className="relative min-h-[400px] overflow-hidden rounded-[1.75rem]">
            <UnsplashPhoto photo={unsplashPhotos.fencefield} width={1800} height={900} className="absolute inset-0 size-full object-cover" alt="A long wooden fence across a green field" priority linked fill />
            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="relative z-20 flex min-h-[400px] max-w-[820px] items-end p-7 text-white lg:p-12">
              <div>
                <div className="inline-flex rounded-full bg-tape px-3 py-1 text-[12.5px] font-semibold tracking-[.1em] text-ink uppercase">Plan it · Fence</div>
                <h1 className="mt-4 font-display text-[40px] leading-[1.02] font-extrabold text-white lg:text-[64px]">{guide.title}</h1>
                <CreatedDate iso={pageCreatedIso(`/guides/${guide.slug}`)} className="mt-3 text-[14px] text-white/80" />
                <p className="mt-4 max-w-[640px] text-[18px] leading-relaxed text-white/90">{guide.dek}</p>
              </div>
            </div>
          </div>
        ) : null}
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="max-w-3xl">
          <header>
            {guide.slug === "plan-a-wood-fence" ? null : <h1 className="text-4xl">{heading}</h1>}
            {guide.slug === "plan-a-wood-fence" ? null : <CreatedDate iso={pageCreatedIso(`/guides/${guide.slug}`)} className="mt-2 text-base text-muted-foreground" />}
            {guide.slug === "plan-a-wood-fence" ? null : <p className="mt-3 text-lg leading-8 text-muted-foreground"><RichText text={guide.dek} /></p>}
            {SAMPLE_JOB_ESTIMATOR[guide.slug] ? (
              <div className="mt-5">
                <SampleJobInstalled href={SAMPLE_JOB_ESTIMATOR[guide.slug]} />
                <p className="mt-4">
                  <Link href={SAMPLE_JOB_ESTIMATOR[guide.slug]} className="btn-primary">
                    Price mine
                  </Link>
                </p>
              </div>
            ) : null}
            {QUOTE_CHECK_GUIDES.has(guide.slug) ? (
              <p className="mt-5">
                <Link href="/quote-checker" className="btn-primary" aria-label="Check a contractor quote">
                  Check quote
                </Link>
              </p>
            ) : null}
            {guide.slug === "how-to-read-a-quote" ? (
              <p className="mt-4 rounded-xl border border-border bg-card px-4 py-3 text-base leading-7">
                Compare a number you already have with a materials list on the{" "}
                <Link href="/quote-checker" className="font-medium text-primary underline-offset-4 hover:underline">
                  quote checker
                </Link>
                . Labor stays a separate range. The page does not store the quote.
              </p>
            ) : null}
          </header>
          <div className="mt-6 grid gap-4">
            <ContentBlocks
              blocks={[
                ...guide.blocks,
                ...(GUIDE_LINK_NOTES[guide.slug] ?? []).map((text) => ({ type: "p" as const, text })),
              ]}
              linkGlossary
            />
          </div>
          {GUIDE_LOCATION_LINKS[guide.slug] ? (
            <p className="mt-4 text-base leading-7">
              {GUIDE_LOCATION_LINKS[guide.slug].before}
              <Link href={GUIDE_LOCATION_LINKS[guide.slug].href} className="font-medium text-primary underline-offset-4 hover:underline">
                {GUIDE_LOCATION_LINKS[guide.slug].label}
              </Link>
              .
            </p>
          ) : null}
        </article>
        <aside className="space-y-4 lg:sticky lg:top-24">
          {tools[0] ? (
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <div className="text-[11.5px] font-semibold tracking-[.09em] text-brick uppercase">Calculate it</div>
              <h2 className="mt-1 font-display text-[22px] font-bold">{tools[0].name}</h2>
              <p className="mt-1 text-[14px] text-ink-soft">{tools[0].summary}</p>
              <Link href={`/tools/${tools[0].slug}`} className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-brick px-4 py-2 text-[18px] font-semibold text-white">Open calculator →</Link>
              {tools.slice(1).map((tool) => (
                <Link key={tool.slug} href={`/tools/${tool.slug}`} className="mt-2 block text-center text-[14px] font-semibold text-brick">{tool.name}</Link>
              ))}
            </div>
          ) : null}
          {hubs.length > 0 ? (
            <div className="rounded-2xl border border-line bg-sand p-5">
              <div className="text-[11.5px] font-semibold tracking-[.09em] text-ink-mute uppercase">Cost estimates</div>
              <ul className="mt-3 space-y-2 text-[15px] font-medium">
                {hubs.map((item) => (
                  <li key={item.guideSlug}><Link href={`/${item.guideSlug}`} className="hover:text-brick">{projectLinkLabel(item)} →</Link></li>
                ))}
              </ul>
            </div>
          ) : null}
          {related.length > 0 ? (
            <div className="rounded-2xl border border-line bg-sand p-5">
              <div className="text-[11.5px] font-semibold tracking-[.09em] text-ink-mute uppercase">More guides</div>
              <ul className="mt-3 space-y-2 text-[15px] font-medium">
                {related.map((item) => (
                  <li key={item.slug}><Link href={`/guides/${item.slug}`} className="hover:text-brick">{item.title} →</Link></li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
        </div>
        {guide.faq.length > 0 ? (
          <section className="max-w-3xl">
            <h2 className="text-2xl">Questions</h2>
            <div className="mt-3 grid gap-4">
              {guide.faq.map((item) => (
                <article key={item.question}>
                  <h3 className="text-xl">{item.question}</h3>
                  <p className="mt-1 text-base leading-7"><RichText text={item.answer} /></p>
                </article>
              ))}
            </div>
          </section>
        ) : null}
        <RelatedProjects types={guide.projectTypes} />
        <section className="rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
          <h2 className="text-2xl text-primary-foreground">Turn the count into an estimate</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-primary-foreground/80">
            Sketch the work, compare materials and labor, and save the plan.
          </p>
          <Link href={guide.projectTypes[0] ? optionsHrefFor(guide.projectTypes[0]) : OPTIONS_HREF} className="mt-4 inline-flex min-h-12 items-center whitespace-nowrap rounded-lg bg-white px-4 py-2 text-[18px] font-medium text-primary">
            See options
          </Link>
        </section>
        <section className="max-w-3xl">
          <h2 className="text-2xl">Sources</h2>
          <ul className="mt-3 grid gap-2 text-base leading-7">
            {guide.sources.map((id) => {
              const source = sourceById(id)
              return (
                <li key={id}>
                  <a href={source.url} rel="noopener noreferrer" className="underline-offset-4 hover:underline">{source.name}</a>
                  <span className="text-muted-foreground"> — {source.published}. Read {source.accessed}.</span>
                </li>
              )
            })}
          </ul>
        </section>
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}

function SampleJobInstalled({ href }: { href: string }) {
  if (!href.startsWith("/workspace?")) return null
  const params = Object.fromEntries(new URLSearchParams(href.slice(href.indexOf("?") + 1)))
  const input = inputFromSearchParams(params)
  if (!input) return null
  const estimate = computeEstimate(input)
  return (
    <p className="text-base leading-7">
      <span className="font-medium">Installed total {formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}.</span>{" "}
      Materials {formatMoney(estimate.materialTotal)}. Labor {formatMoney(estimate.laborLow)}–{formatMoney(estimate.laborHigh)}. {installedCaption(input.projectType)}.
    </p>
  )
}

