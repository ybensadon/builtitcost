import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getGuide, guideList } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"
import { getTool } from "@/data/resources/tools"
import { Disclaimer } from "@/components/disclaimer"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { RelatedProjects } from "@/components/resources/related-projects"
import { RichText } from "@/components/resources/rich-text"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { SITE_NAME, siteUrl } from "@/lib/site"
import type { Block } from "@/data/resources/types"

export function generateStaticParams() {
  return guideList.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  const guide = getGuide(slug)
  if (!guide) return { title: "Guide" }
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: { title: guide.title, description: guide.description, url: `/guides/${guide.slug}`, type: "article" },
  }
}

export default async function GuidePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const guide = getGuide(slug)
  if (!guide) notFound()
  const tools = guide.toolSlugs.map((item) => getTool(item)).filter((tool) => tool != null)
  const related = guide.related.map((item) => getGuide(item)).filter((item) => item != null)
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/resources", label: "Resources" },
    { href: "/guides", label: "Guides" },
    { label: guide.title },
  ]
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        datePublished: "2026-11-30",
        dateModified: "2026-11-30",
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME },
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
    ],
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-6xl gap-8 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ResourceCrumbs items={crumbs} />
        <article className="max-w-3xl">
          <header>
            <h1 className="text-4xl">{guide.title}</h1>
            <p className="mt-3 text-lg leading-8 text-muted-foreground">{guide.dek}</p>
            <p className="mt-2 text-base text-muted-foreground">Updated {guide.updated}</p>
            {guide.slug === "how-to-read-a-quote" ? (
              <p className="mt-4 rounded-xl border border-border bg-card px-4 py-3 text-base leading-7">
                Compare a number you already have with a materials takeoff on the{" "}
                <Link href="/quote-checker" className="font-medium text-primary underline-offset-4 hover:underline">
                  quote checker
                </Link>
                . Labor stays a separate range. The page does not store the quote.
              </p>
            ) : null}
          </header>
          <div className="mt-6 grid gap-4">
            {guide.blocks.map((block, index) => (
              <BlockView key={index} block={block} />
            ))}
          </div>
        </article>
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
        {tools.length > 0 ? (
          <section>
            <h2 className="text-2xl">Calculators</h2>
            <ul className="mt-3 flex flex-wrap gap-3">
              {tools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`} className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 text-base font-medium">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {related.length > 0 ? (
          <section>
            <h2 className="text-2xl">More guides</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`/guides/${item.slug}`} className="inline-flex min-h-11 items-center text-base underline-offset-4 hover:underline">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <RelatedProjects types={guide.projectTypes} />
        <section className="rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
          <h2 className="text-2xl text-primary-foreground">Turn the count into an estimate</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-primary-foreground/80">
            Sketch the work, keep the waste on each line, and publish a page. Labor stays beside the material total.
          </p>
          <Link href={`/workspace?type=${guide.projectTypes[0]}`} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-white px-4 text-base font-medium text-primary">
            Start a full estimate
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

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 className="text-2xl">{block.text}</h2>
    case "h3":
      return <h3 className="text-xl">{block.text}</h3>
    case "p":
      return <p className="text-base leading-7"><RichText text={block.text} /></p>
    case "note":
      return <p className="rounded-xl border border-border bg-[#f3f4f2] px-4 py-3 text-base leading-7"><RichText text={block.text} /></p>
    case "ul":
      return (
        <ul className="grid list-disc gap-2 pl-5 text-base leading-7">
          {block.items.map((item) => (
            <li key={item}><RichText text={item} /></li>
          ))}
        </ul>
      )
    case "table":
      return (
        <div className="max-w-full min-w-0 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-base">
            <caption className="px-3 py-2 text-left text-base text-muted-foreground">{block.caption}</caption>
            <thead className="bg-muted/70">
              <tr>
                {block.headers.map((header) => (
                  <th key={header} className="px-3 py-2 font-medium">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join("|")} className="border-t border-border">
                  {row.map((cell, index) => (
                    <td key={`${cell}-${index}`} className="px-3 py-3 align-top">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}
