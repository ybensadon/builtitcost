import type { Metadata } from "next"
import Link from "next/link"
import { guideList } from "@/data/resources"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"

const description =
  "Cost guides and planning articles for fences, slabs, decks, counters, and floors. Every dollar figure names the public source and the date read."

export const metadata: Metadata = {
  title: "Cost guides",
  description,
  alternates: { canonical: "/guides" },
  openGraph: { title: "Cost guides", description, url: "/guides" },
}

export default function GuidesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10">
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { href: "/resources", label: "Resources" }, { label: "Guides" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">Guides</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Cost ranges and planning notes for the projects people actually start. When two sources disagree, both ranges stay on the page.
          </p>
        </header>
        <ul className="grid gap-4 sm:grid-cols-2">
          {guideList.map((guide) => (
            <li key={guide.slug}>
              <Link href={`/guides/${guide.slug}`} className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
                <h2 className="text-2xl">{guide.title}</h2>
                <p className="mt-2 text-base leading-7 text-muted-foreground">{guide.dek}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
