import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getGuide } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"
import { toolPageLinks, toolCrumbs } from "@/data/resources/tool-nav"
import { getTool, toolList } from "@/data/resources/tools"
import { Disclaimer } from "@/components/disclaimer"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { ToolDiagram } from "@/components/resources/diagrams"
import { RelatedProjects } from "@/components/resources/related-projects"
import { RelatedTools } from "@/components/resources/related-tools"
import { RichText } from "@/components/resources/rich-text"
import { ToolCalculator } from "@/components/resources/tool-calculator"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { runTool } from "@/lib/calculators"
import { TOOLS_UPDATED } from "@/lib/dates"
import { webApplicationLd } from "@/lib/jsonld"
import { siteUrl } from "@/lib/site"
import { toolsShareImages } from "@/lib/share-image"

export function generateStaticParams() {
  return toolList.map((tool) => ({ slug: tool.slug }))
}


export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params
  const tool = getTool(slug)
  if (!tool) notFound()
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: { title: tool.title, description: tool.description, url: `/tools/${tool.slug}`, images: toolsShareImages },
  }
}

export default async function ToolPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const tool = getTool(slug)
  if (!tool) notFound()
  const example = runTool(tool.kind, tool.defaults)
  const guides = tool.guideSlugs.map((item) => getGuide(item)).filter((guide) => guide != null)
  const crumbs = toolCrumbs(tool.title)
  const links = toolPageLinks(tool)
  const appLd = webApplicationLd({
    name: tool.title,
    description: tool.description,
    href: `/tools/${tool.slug}`,
    updated: tool.updated ?? TOOLS_UPDATED,
  })
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-w-0 max-w-6xl gap-8 px-4 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appLd) }} />
        <ResourceCrumbs items={crumbs} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">{tool.title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">{tool.summary}</p>
          <p className="mt-2 text-base text-muted-foreground">Updated {tool.updated ?? TOOLS_UPDATED}</p>
        </header>
        <ToolCalculator tool={tool} />
        {tool.diagram === "none" ? null : <ToolDiagram kind={tool.diagram} />}
        <section className="max-w-3xl">
          <h2 className="text-2xl">Worked example</h2>
          <p className="mt-2 text-base leading-7">The form opens on this example. Change any field and the result above follows.</p>
          <ol className="mt-3 grid list-decimal gap-2 pl-5 text-base leading-7">
            {example.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <section className="max-w-3xl">
          <h2 className="text-2xl">Tips</h2>
          <ul className="mt-3 grid gap-2 text-base leading-7">
            {tool.tips.map((tip) => (
              <li key={tip} className="rounded-lg border border-border bg-card px-3 py-2">{tip}</li>
            ))}
          </ul>
        </section>
        {tool.sections?.map((section) => (
          <section key={section.heading} className="max-w-3xl">
            <h2 className="text-2xl">{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-2 text-base leading-7">{text}</p>
            ))}
          </section>
        ))}
        <section className="max-w-3xl">
          <h2 className="text-2xl">Questions</h2>
          <div className="mt-3 grid gap-4">
            {tool.faq.map((item) => (
              <article key={item.question}>
                <h3 className="text-xl">{item.question}</h3>
                <p className="mt-1 text-base leading-7"><RichText text={item.answer} /></p>
              </article>
            ))}
          </div>
        </section>
        {guides.length > 0 ? (
          <section>
            <h2 className="text-2xl">Related guides</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`} className="inline-flex min-h-11 items-center text-base font-medium text-primary underline-offset-4 hover:underline">
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {links.length > 0 ? (
          <section>
            <h2 className="text-2xl">Cost pages and estimates</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-base font-medium text-primary underline-offset-4 hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <RelatedTools slug={tool.slug} />
        <RelatedProjects types={tool.projectTypes} />
        <section className="rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
          <h2 className="text-2xl text-primary-foreground">Start a full estimate</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-primary-foreground/80">
            The calculator is the quantity. A published estimate adds the material prices, the waste already in each line, and a labor range that stays separate.
          </p>
          <Link href={`/workspace?type=${tool.workspaceType}`} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-white px-4 text-base font-medium text-primary">
            Open the workspace
          </Link>
        </section>
        <section className="max-w-3xl">
          <h2 className="text-2xl">Sources</h2>
          <ul className="mt-3 grid gap-2 text-base leading-7">
            {tool.sources.map((id) => {
              const source = sourceById(id)
              return (
                <li key={id}>
                  <a href={source.url} rel="noopener noreferrer" className="underline-offset-4 hover:underline">{source.name}</a>
                  <span className="text-muted-foreground"> — {source.published}. Read {source.accessed}.</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-base text-muted-foreground">Canonical: {siteUrl()}/tools/{tool.slug}</p>
        </section>
        <Disclaimer />
      </main>
      <SiteFooter />
    </>
  )
}
