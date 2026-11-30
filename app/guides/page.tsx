import type { Metadata } from "next"
import Link from "next/link"
import { checklists, glossary, guideList } from "@/data/resources"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"

const description =
  "Cost guides, a glossary, and checklists for planning a remodel. Dollar figures in the articles name the public source and the date they were read."

export const metadata: Metadata = {
  title: "Guides",
  description,
  alternates: { canonical: "/guides" },
  openGraph: { title: "Guides", description, url: "/guides" },
}

export default function GuidesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10">
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: "Guides" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">Guides</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Articles on cost ranges and how to plan the work, plus the glossary and checklists that used to live under Resources.
          </p>
          <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-base">
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#articles">Articles</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#glossary">Glossary</a>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href="#checklists">Checklists</a>
          </nav>
        </header>

        <section id="articles" className="scroll-mt-24">
          <h2 className="text-3xl">Articles</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            Cost ranges and planning notes. When two sources disagree, both ranges stay on the page.
          </p>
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

        <section id="glossary" className="scroll-mt-24">
          <h2 className="text-3xl">Glossary</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
            {glossary.length} plain definitions for the words the calculators use. A price in a definition is the published range cited on the matching guide.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {glossary.map((entry) => (
              <li key={entry.term}>
                <Link href="/guides/glossary" className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-3 text-base">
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

        <section id="checklists" className="scroll-mt-24">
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
