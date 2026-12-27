import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import { projectList, projectMeta } from "@/data/projects"
import { EstimateCards } from "@/components/estimate-cards"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { listEstimates } from "@/lib/estimates-store"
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
        <h1 className="text-4xl">Remodel estimate library</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every project BuildItCost generates with its AI tools gets its own page, and projects visitors create are kept for others to use. Start from one close to your job, or open a blank workspace. To browse the published estimates for one city, open{" "}
          <Link href="/locations" className="font-medium text-primary underline-offset-4 hover:underline">
            the city estimate index
          </Link>
          .
        </p>
        <Suspense fallback={<p className="mt-6 text-sm">Loading the library…</p>}>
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
      className={`rounded-full border px-3 py-1 ${active ? "border-primary bg-accent text-foreground" : "border-border text-muted-foreground"}`}
    >
      {children}
    </Link>
  )
}
