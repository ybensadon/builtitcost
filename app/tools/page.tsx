import type { Metadata } from "next"
import Link from "next/link"
import { MONEY_TOOLS, navTools } from "@/data/resources/tool-nav"
import type { ToolDef } from "@/data/resources/types"
import { CONCRETE_TOOL_SLUGS, toolList } from "@/data/resources/tools"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { HOME_AND_TOOLS_INDEX_UPDATED } from "@/lib/dates"
import { toolsItemListLd, webPageLd } from "@/lib/jsonld"
import { toolsShareImages } from "@/lib/share-image"
import { TOOL_JOB_PAGE, TOOL_PARENT_EXEMPT } from "@/lib/estimate-hub"

const title = "Concrete calculator and project tools"
const description =
  "Concrete calculator, gravel calculator, mulch calculator, paint calculator and more, with waste counted and sources cited. Planning numbers, not quotes."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools" },
  openGraph: { title, description, url: "/tools", images: toolsShareImages },
}

function ToolCard({ tool }: { tool: ToolDef }) {
  const job = TOOL_JOB_PAGE[tool.slug] ?? TOOL_PARENT_EXEMPT[tool.slug]
  return (
    <li className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
      <Link href={`/tools/${tool.slug}`} className="flex min-h-11 flex-1 flex-col">
        <h3 className="text-2xl">{tool.name}</h3>
        <p className="mt-2 text-base leading-7 text-muted-foreground">{tool.summary}</p>
      </Link>
      {job ? (
        <Link href={job.href} className="btn-tertiary mt-2 self-start text-[16px]" aria-label={`${job.label} estimate`}>
          View costs →
        </Link>
      ) : null}
    </li>
  )
}

export default function ToolsPage() {
  const concrete = CONCRETE_TOOL_SLUGS.map((slug) => toolList.find((tool) => tool.slug === slug)).filter((tool) => tool != null)
  const others = toolList.filter((tool) => !CONCRETE_TOOL_SLUGS.includes(tool.slug))
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-[1280px] gap-8 px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(toolsItemListLd(navTools)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: title, path: "/tools", modified: HOME_AND_TOOLS_INDEX_UPDATED })) }} />
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: "Calculators" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">{title}</h1>
          <p className="mt-2 text-[13px] font-semibold tracking-[.08em] text-brick uppercase">Quantity calculators (materials only)</p>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Start with the concrete slab calculator, then the asphalt calculator, paint calculator, drywall calculator, roofing calculator, stair calculator, siding calculator, paver calculator, and fence calculator. A footing, piers, and fence post holes sit with the slab. For the yard, the gravel calculator, mulch calculator, and soil calculator turn a bed or a drive into cubic yards, and the lumber calculator covers board feet. Each card names the cost page it belongs to. Volumes use the same yard conversion as the materials list, and bags, boxes, bundles, and sheets round up. A payment calculator and published resale figures sit with the quote checker.
          </p>
        </header>
        <section aria-labelledby="concrete-tools" className="grid gap-4">
          <h2 id="concrete-tools" className="text-3xl">Concrete calculator</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {concrete.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="project-tools" className="grid gap-4">
          <h2 id="project-tools" className="text-3xl">Project calculators</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </ul>
        </section>
        <ul className="grid gap-4 sm:grid-cols-3">
          {MONEY_TOOLS.map((tool) => (
            <li key={tool.slug}>
              <Link href={tool.href} className="flex h-full min-h-11 min-w-0 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
                <h2 className="text-2xl">{tool.name}</h2>
                <p className="mt-2 text-base leading-7 text-muted-foreground">{tool.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
