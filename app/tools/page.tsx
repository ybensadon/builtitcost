import type { Metadata } from "next"
import Link from "next/link"
import type { ToolDef } from "@/data/resources/types"
import { CONCRETE_TOOL_SLUGS, toolList } from "@/data/resources/tools"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { toolsShareImages } from "@/lib/share-image"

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
  return (
    <li>
      <Link href={`/tools/${tool.slug}`} className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
        <h3 className="text-2xl">{tool.name}</h3>
        <p className="mt-2 text-base leading-7 text-muted-foreground">{tool.summary}</p>
      </Link>
    </li>
  )
}

export default function ToolsPage() {
  const concrete = CONCRETE_TOOL_SLUGS.map((slug) => toolList.find((tool) => tool.slug === slug)).filter((tool) => tool != null)
  const others = toolList.filter((tool) => !CONCRETE_TOOL_SLUGS.includes(tool.slug))
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10">
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: "Tools" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">{title}</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Start with the concrete calculator for a slab, a footing, piers, or fence post holes. For the yard, the gravel calculator, mulch calculator, and soil calculator turn a bed or a drive into cubic yards. For framing and exteriors, use the lumber calculator, roofing calculator, or stair calculator, and the paint calculator when the walls are ready. Volumes use the same yard conversion as the materials list, and bags, boxes, bundles, and sheets round up. A payment calculator and published resale figures sit with the quote checker.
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
        <Link href="/quote-checker" className="flex min-h-11 min-w-0 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
          <h2 className="text-2xl">Quote checker</h2>
          <p className="mt-2 text-base leading-7 text-muted-foreground">
            Compare a contractor&apos;s total with a materials subtotal and a separate labor range. Nothing you type is stored.
          </p>
        </Link>
        <ul className="grid gap-4 sm:grid-cols-2">
          <li>
            <Link href="/tools/financing-calculator" className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
              <h2 className="text-2xl">Financing</h2>
              <p className="mt-2 text-base leading-7 text-muted-foreground">Monthly payment, interest, and total paid from a rate you type. No default rate and no lender form.</p>
            </Link>
          </li>
          <li>
            <Link href="/tools/remodel-roi" className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
              <h2 className="text-2xl">Resale value</h2>
              <p className="mt-2 text-base leading-7 text-muted-foreground">2025 Cost vs. Value job cost, resale value, and cost recouped, nationally and by region.</p>
            </Link>
          </li>
        </ul>
      </main>
      <SiteFooter />
    </>
  )
}
