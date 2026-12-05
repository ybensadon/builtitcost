import type { Metadata } from "next"
import Link from "next/link"
import { toolList } from "@/data/resources/tools"
import { ResourceCrumbs } from "@/components/resources/crumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { toolsShareImages } from "@/lib/share-image"

const description =
  "Quantity calculators for concrete, gravel, pavers, fence, decks, tile, drywall, paint, and countertops, plus a financing calculator and published resale figures."

export const metadata: Metadata = {
  title: "Calculators",
  description,
  alternates: { canonical: "/tools" },
  openGraph: { title: "Calculators", description, url: "/tools", images: toolsShareImages },
}

export default function ToolsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10">
        <ResourceCrumbs items={[{ href: "/", label: "Home" }, { label: "Tools" }]} />
        <header className="max-w-3xl">
          <h1 className="text-4xl">Calculators</h1>
          <p className="mt-3 text-lg leading-8 text-muted-foreground">
            Fast counts you can do before a full estimate. Volumes use the same yard conversion as the materials list. Bags, boxes, and sheets round up. A payment calculator and published resale figures sit with the quote checker.
          </p>
        </header>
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
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {toolList.map((tool) => (
            <li key={tool.slug}>
              <Link href={`/tools/${tool.slug}`} className="flex h-full min-h-11 flex-col rounded-2xl border border-border bg-card p-4 hover:border-primary/40">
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
