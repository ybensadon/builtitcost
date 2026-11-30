import type { Metadata } from "next"
import Link from "next/link"
import { checklists, guideList, glossary } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"

const description =
  "Calculators, cited cost guides, permit checklists, a short glossary, and the method behind BuildItCost estimates. Dollar figures stay attached to a source."

export const metadata: Metadata = {
  title: "Resources",
  description,
  alternates: { canonical: "/resources" },
  openGraph: { title: "Resources", description, url: "/resources" },
}

const cards = [
  { href: "/tools", title: "Calculators", text: `${toolList.length} quantity tools, plus a financing calculator and a resale-value index.` },
  { href: "/guides", title: "Guides", text: `${guideList.length} articles on cost ranges and how to plan the common projects.` },
  { href: "/resources/checklists", title: "Checklists", text: `${checklists.length} lists for ordering, a permit packet, and reading a quote.` },
  { href: "/resources/glossary", title: "Glossary", text: `${glossary.length} plain definitions for the words the calculators use.` },
  { href: "/methodology", title: "Methodology", text: "How a quantity becomes a price, and which public pages the ranges come from." },
  { href: "/estimates", title: "Published estimates", text: "Full materials lists with waste, package counts, and labor kept off the material total." },
]

export default function ResourcesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10">
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: "Resources" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">Resources</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Plan the work in pieces. A calculator counts. A guide cites the price range. An estimate puts both into a page you can share.
          </p>
        </header>
        <ul className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <li key={card.href}>
              <Link href={card.href} className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
                <h2 className="text-2xl">{card.title}</h2>
                <p className="mt-2 text-base leading-7 text-muted-foreground">{card.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
