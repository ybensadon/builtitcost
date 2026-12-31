import type { Metadata } from "next"
import Link from "next/link"
import { checklists, glossary, guideList } from "@/data/resources"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { TOOLS_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"
import { guidesShareImages } from "@/lib/share-image"
import { COMPARISON_GUIDES } from "@/lib/options"

const description =
  "Unbiased guides to planning a home project: options, costs and checklists, with public sources named."

export const metadata: Metadata = {
  title: "Guides",
  description,
  alternates: { canonical: "/guides" },
  openGraph: { title: "Guides", description, url: "/guides", images: guidesShareImages },
}

export default function GuidesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-[1280px] gap-10 px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: "Guides", path: "/guides", modified: TOOLS_UPDATED })) }} />
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: "Guides" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">Guides</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Weigh your options, understand the costs, and plan your project before you spend.
          </p>
          <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-base">
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#comparisons">Comparisons</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#articles">Articles</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#glossary">Glossary</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#checklists">Checklists</a>
          </nav>
        </header>

        <section id="comparisons">
          <h2 className="text-3xl">Comparison guides</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Side-by-side options that already exist on this site. Until an options intake launches, See options opens these pages.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {COMPARISON_GUIDES.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="articles">
          <h2 className="text-3xl">Articles</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Cost ranges and planning notes. When two sources disagree, both ranges stay on the page.
          </p>
          <nav aria-label="Guide topics" className="mt-4 grid gap-3 text-base leading-7">
            <p>
              <span className="font-medium">Concrete, patios, and driveways. </span>
              <Link href="/guides/concrete-patio-cost" className="font-medium text-primary underline-offset-4 hover:underline">Concrete patio cost</Link>
              {", "}
              <Link href="/guides/concrete-vs-pavers" className="font-medium text-primary underline-offset-4 hover:underline">Concrete versus pavers</Link>
              {", "}
              <Link href="/guides/concrete-vs-asphalt-driveway" className="font-medium text-primary underline-offset-4 hover:underline">Asphalt vs. concrete driveway cost</Link>
              {", "}
              <Link href="/paver-patio-cost" className="font-medium text-primary underline-offset-4 hover:underline">Paver patio cost per square foot</Link>
              {", "}
              <Link href="/driveway-cost" className="font-medium text-primary underline-offset-4 hover:underline">Driveway material cost</Link>
              {", "}
              <Link href="/concrete-slab-cost" className="font-medium text-primary underline-offset-4 hover:underline">Concrete slab cost</Link>
              {", "}
              <Link href="/guides/shed-foundation-cost" className="font-medium text-primary underline-offset-4 hover:underline">Shed foundation cost</Link>
              {", and "}
              <Link href="/guides/roof-replacement-cost-2000-sq-ft" className="font-medium text-primary underline-offset-4 hover:underline">2,000 sq ft roof replacement cost</Link>
              {", "}
              <Link href="/guides/vinyl-vs-fiber-cement-siding-cost" className="font-medium text-primary underline-offset-4 hover:underline">Vinyl vs fiber cement siding cost</Link>
              {", and "}
              <Link href="/guides/what-to-look-for-in-a-concrete-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a concrete quote</Link>
              {", "}
              <Link href="/guides/40x60-concrete-slab-cost" className="font-medium text-primary underline-offset-4 hover:underline">40x60 concrete slab cost</Link>
              {", "}
              <Link href="/guides/12x12-paver-patio-cost" className="font-medium text-primary underline-offset-4 hover:underline">12x12 paver patio cost</Link>
              {", "}
              <Link href="/guides/12x16-shed-cost" className="font-medium text-primary underline-offset-4 hover:underline">12x16 shed cost</Link>
              {", "}
              <Link href="/guides/metal-roof-vs-shingles-cost" className="font-medium text-primary underline-offset-4 hover:underline">Metal roof vs shingles cost</Link>
              {", and "}
              <Link href="/guides/retaining-wall-permit-guide" className="font-medium text-primary underline-offset-4 hover:underline">Retaining wall permit guide</Link>
              {", "}
              <Link href="/guides/24x24-garage-cost" className="font-medium text-primary underline-offset-4 hover:underline">24x24 garage cost</Link>
              {", and "}
              <Link href="/guides/gutter-cost-2000-sq-ft-house" className="font-medium text-primary underline-offset-4 hover:underline">Gutter cost for a 2000 sq ft house</Link>
              .
            </p>
            <p>
              <span className="font-medium">Decks. </span>
              <Link href="/deck-building-cost" className="font-medium text-primary underline-offset-4 hover:underline">Deck building materials</Link>
              {", "}
              <Link href="/deck-board-cost" className="font-medium text-primary underline-offset-4 hover:underline">Deck board replacement</Link>
              {", "}
              <Link href="/guides/wood-vs-composite-deck" className="font-medium text-primary underline-offset-4 hover:underline">Wood versus composite</Link>
              {", and "}
              <Link href="/guides/deck-boards-joists-and-cost" className="font-medium text-primary underline-offset-4 hover:underline">Boards, joists, and cost</Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-deck-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a deck quote</Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-fence-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a fence quote</Link>
              {", and "}
              <Link href="/guides/12x16-deck-cost" className="font-medium text-primary underline-offset-4 hover:underline">12x16 deck cost</Link>
              {", "}
              <Link href="/guides/deck-permit-guide" className="font-medium text-primary underline-offset-4 hover:underline">Deck permit guide</Link>
              {", and "}
              <Link href="/guides/200-ft-chain-link-fence-cost" className="font-medium text-primary underline-offset-4 hover:underline">200 ft chain link fence cost</Link>
              .
            </p>
            <p>
              <span className="font-medium">Interior. </span>
              <Link href="/kitchen-remodel-cost" className="font-medium text-primary underline-offset-4 hover:underline">Kitchen remodel</Link>
              {", "}
              <Link href="/guides/countertop-cost-by-material" className="font-medium text-primary underline-offset-4 hover:underline">Countertop cost by material</Link>
              {", "}
              <Link href="/bathroom-remodel-cost" className="font-medium text-primary underline-offset-4 hover:underline">Bathroom remodel</Link>
              {", "}
              <Link href="/guides/lvp-vs-laminate-vs-hardwood" className="font-medium text-primary underline-offset-4 hover:underline">LVP, laminate, and hardwood</Link>
              {", "}
              <Link href="/guides/interior-paint-planning" className="font-medium text-primary underline-offset-4 hover:underline">Interior paint planning</Link>
              {", "}
              <Link href="/guides/drywall-cost-and-quantities" className="font-medium text-primary underline-offset-4 hover:underline">Drywall cost</Link>
              {", and "}
              <Link href="/guides/basement-egress-window-cost" className="font-medium text-primary underline-offset-4 hover:underline">Basement egress windows</Link>
              {", "}
              <Link href="/guides/1000-sq-ft-lvp-flooring-cost" className="font-medium text-primary underline-offset-4 hover:underline">1,000 sq ft LVP flooring cost</Link>
              {", and "}
              <Link href="/guides/10-window-replacement-cost" className="font-medium text-primary underline-offset-4 hover:underline">10 window replacement cost</Link>
              {", "}
              <Link href="/guides/cost-to-drywall-a-12x12-room" className="font-medium text-primary underline-offset-4 hover:underline">Cost to drywall a 12x12 room</Link>
              {", "}
              <Link href="/guides/tub-to-shower-conversion-cost" className="font-medium text-primary underline-offset-4 hover:underline">Tub to shower conversion cost</Link>
              {", "}
              <Link href="/guides/cost-to-add-a-bathroom-in-basement" className="font-medium text-primary underline-offset-4 hover:underline">Cost to add a bathroom in a basement</Link>
              {", "}
              <Link href="/guides/3-ton-heat-pump-replacement-cost" className="font-medium text-primary underline-offset-4 hover:underline">3 ton heat pump replacement cost</Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-siding-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a siding quote</Link>
              {", and "}
              <Link href="/guides/what-to-look-for-in-a-painting-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a painting quote</Link>
              {", "}
              <Link href="/guides/cost-to-carpet-a-12x12-room" className="font-medium text-primary underline-offset-4 hover:underline">Cost to carpet a 12x12 room</Link>
              {", "}
              <Link href="/guides/500-sq-ft-tile-floor-cost" className="font-medium text-primary underline-offset-4 hover:underline">500 sq ft tile floor cost</Link>
              {", "}
              <Link href="/guides/2000-sq-ft-exterior-painting-cost" className="font-medium text-primary underline-offset-4 hover:underline">2000 sq ft exterior painting cost</Link>
              {", "}
              <Link href="/guides/12x12-room-addition-cost" className="font-medium text-primary underline-offset-4 hover:underline">12x12 room addition cost</Link>
              {", "}
              <Link href="/guides/200-amp-panel-upgrade-cost" className="font-medium text-primary underline-offset-4 hover:underline">200 amp panel upgrade cost</Link>
              {", "}
              <Link href="/guides/1000-sq-ft-attic-insulation-cost" className="font-medium text-primary underline-offset-4 hover:underline">1000 sq ft attic insulation cost</Link>
              {", "}
              <Link href="/guides/quartz-vs-granite-cost" className="font-medium text-primary underline-offset-4 hover:underline">Quartz vs granite cost</Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-an-electrical-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in an electrical quote</Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-plumbing-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a plumbing quote</Link>
              {", "}
              <Link href="/guides/what-to-look-for-in-a-drywall-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a drywall quote</Link>
              {", and "}
              <Link href="/guides/what-to-look-for-in-a-flooring-quote" className="font-medium text-primary underline-offset-4 hover:underline">What to look for in a flooring quote</Link>
              .
            </p>
          </nav>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {guideList.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guides/${guide.slug}`} className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
                  <h3 className="text-2xl">{guide.title}</h3>
                  <p className="mt-2 text-base leading-7 text-muted-foreground">{guide.dek}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="glossary">
          <h2 className="text-3xl">Glossary</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            {glossary.length} plain definitions for the words the calculators use. A price in a definition is the published range cited on the matching guide.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {glossary.map((entry) => (
              <li key={entry.term}>
                <Link href="/guides/glossary" className="inline-flex min-h-12 items-center rounded-full border border-border bg-card px-3 py-2 text-[18px]">
                  {entry.term}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <Link href="/guides/glossary" className="font-medium text-primary underline-offset-4 hover:underline">
              Open the full glossary
            </Link>
          </p>
        </section>

        <section id="checklists">
          <h2 className="text-3xl">Checklists</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Lists for ordering materials, a permit packet, and reading a quote. No contact form on these pages.
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {checklists.map((list) => (
              <li key={list.slug}>
                <Link href={`/guides/checklists#${list.slug}`} className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
                  <h3 className="text-2xl">{list.title}</h3>
                  <p className="mt-2 text-base leading-7 text-muted-foreground">{list.intro}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
