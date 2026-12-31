import type { Metadata } from "next"
import { checklists } from "@/data/resources"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import Link from "next/link"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { TOOLS_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"
import { guidesShareImages } from "@/lib/share-image"

const description =
  "Checklists for ordering materials, gathering a permit packet, and reading a contractor quote, with no contact form and no invented prices here."

export const metadata: Metadata = {
  title: "Planning checklists",
  description,
  alternates: { canonical: "/guides/checklists" },
  openGraph: { title: "Planning checklists", description, url: "/guides/checklists", images: guidesShareImages },
}

export default function ChecklistsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-3xl gap-8 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: "Checklists", path: "/guides/checklists", modified: TOOLS_UPDATED })) }} />
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { href: "/guides", label: "Guides" }, { label: "Checklists" }]} />
        <header>
          <h1 className="text-4xl">Checklists</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Use these before you call a yard or a contractor. The longer versions live in the guides on permits and quotes.
          </p>
        </header>
        {checklists.map((list) => (
          <section key={list.slug} id={list.slug}>
            <h2 className="text-2xl">{list.title}</h2>
            <p className="mt-2 text-base leading-7">{list.intro}</p>
            <ol className="mt-4 grid list-decimal gap-4 pl-5">
              {list.items.map((item) => (
                <li key={item.title} className="text-base leading-7">
                  <span className="font-medium">{item.title}. </span>
                  {item.detail}
                </li>
              ))}
            </ol>
          </section>
        ))}
        <p className="text-base leading-7">
          Related guides:{" "}
          <Link href="/guides/what-to-look-for-in-an-hvac-quote" className="font-medium text-primary underline-offset-4 hover:underline">what to look for in an HVAC quote</Link>
          {" and the "}
          <Link href="/guides/basement-finishing-permit-and-code-guide" className="font-medium text-primary underline-offset-4 hover:underline">basement finishing permit and code guide</Link>
          {", "}
          <Link href="/guides/what-to-look-for-in-a-fence-quote" className="font-medium text-primary underline-offset-4 hover:underline">what to look for in a fence quote</Link>
          {", and the "}
          <Link href="/guides/retaining-wall-permit-guide" className="font-medium text-primary underline-offset-4 hover:underline">retaining wall permit guide</Link>
          {", and the "}
          <Link href="/guides/deck-permit-guide" className="font-medium text-primary underline-offset-4 hover:underline">deck permit guide</Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  )
}
