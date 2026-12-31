import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import { projectList, projectMeta } from "@/data/projects"
import { EstimateCards } from "@/components/estimate-cards"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { PROJECT_PAGES_UPDATED } from "@/lib/dates"
import { listEstimates } from "@/lib/estimates-store"
import { webPageLd } from "@/lib/jsonld"
import type { ProjectType } from "@/lib/types"

export const metadata = {
  title: "Remodel estimate library",
  description:
    "Browse remodel material estimates by project type and city. Each page is an itemized materials list with quantities, waste, and labor range kept separate.",
  alternates: { canonical: "/estimates" },
}

export default function EstimatesPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-5 lg:px-10 py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: "Remodel estimate library", path: "/estimates", modified: PROJECT_PAGES_UPDATED })) }} />
        <h1 className="text-4xl">Remodel estimate library</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every project BuildItCost generates with its AI tools gets its own page, and projects visitors create are kept for others to use. Start from one close to your job, or open a blank workspace. To browse the published estimates for one city, open{" "}
          <Link href="/locations" className="font-medium text-primary underline-offset-4 hover:underline">
            the city estimate index
          </Link>
          .
        </p>
        <Suspense fallback={<LibrarySkeleton />}>
          <Library searchParams={props.searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  )
}

async function Library({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const type = typeof params.type === "string" ? params.type : ""
  const projectType = projectList.some((project) => project.type === type) ? (type as ProjectType) : undefined
  let estimates: Awaited<ReturnType<typeof listEstimates>> = []
  try {
    estimates = await listEstimates({ projectType, indexableOnly: true, caps: "hub", take: 200 })
  } catch {
    return <p className="mt-6 text-sm">The estimate library isn&apos;t available right now. Please try again later.</p>
  }
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <Filter href="/estimates" active={!projectType}>All</Filter>
        {projectList.map((project) => (
          <Filter key={project.type} href={`/estimates?type=${project.type}`} active={projectType === project.type}>
            {project.name}
          </Filter>
        ))}
      </div>
      {projectType ? (
        <p className="mt-4 text-sm">
          Showing {projectMeta(projectType).name.toLowerCase()} estimates,{" "}
          <Link href="/estimates" className="font-medium text-primary underline-offset-4 hover:underline">
            clear filter
          </Link>
          .
        </p>
      ) : null}
      <div className="mt-6">
        {estimates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No estimates in this view yet.</p>
        ) : (
          <EstimateCards estimates={estimates} />
        )}
      </div>
      <p className="mt-8 text-sm">
        <Link className="font-medium text-primary underline-offset-4 hover:underline" href="/workspace">
          Start your own estimate
        </Link>
      </p>
    </>
  )
}

function Filter({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-10 items-center rounded-full border px-3 py-1.5 text-base ${active ? "border-primary bg-accent text-foreground" : "border-border text-muted-foreground"}`}
    >
      {children}
    </Link>
  )
}

function LibrarySkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading the library…</p>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full border border-primary bg-accent px-3 py-1 text-foreground">All</span>
        {projectList.map((project) => (
          <span key={project.type} className="rounded-full border border-border px-3 py-1 text-muted-foreground">
            {project.name}
          </span>
        ))}
      </div>
      <div className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
            <div className="flex flex-col p-4">
              <div className="h-3 w-28 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-6 w-5/6 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-4 w-2/5 animate-pulse rounded bg-muted" />
              <div className="mt-1 h-3 w-1/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
