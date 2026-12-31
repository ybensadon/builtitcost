import type { Metadata } from "next"
import { glossary } from "@/data/resources"
import { glossaryAnchor } from "@/components/resources/blocks"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { TOOLS_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"
import { guidesShareImages } from "@/lib/share-image"

const description =
  "Plain definitions for cubic yards, waste, short loads, bag yield, thinset, grout, refacing, and the other terms used on BuildItCost calculators."

export const metadata: Metadata = {
  title: "Construction glossary",
  description,
  alternates: { canonical: "/guides/glossary" },
  openGraph: { title: "Construction glossary", description, url: "/guides/glossary", images: guidesShareImages },
}

export default function GlossaryPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-3xl gap-8 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: "Glossary", path: "/guides/glossary", modified: TOOLS_UPDATED })) }} />
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { href: "/guides", label: "Guides" }, { label: "Glossary" }]} />
        <header>
          <h1 className="text-4xl">Glossary</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Short definitions for the words on the calculators and guides. Prices, when a definition names one, are the published ranges cited on the matching guide.
          </p>
        </header>
        <dl className="grid gap-5">
          {glossary.map((entry) => (
            <div key={entry.term} id={glossaryAnchor(entry.term)}>
              <dt className="text-xl">{entry.term}</dt>
              <dd className="mt-1 text-base leading-7">{entry.definition}</dd>
            </div>
          ))}
        </dl>
      </main>
      <SiteFooter />
    </>
  )
}
