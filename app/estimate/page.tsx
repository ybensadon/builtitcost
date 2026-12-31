import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { projectList } from "@/data/projects"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { hubUnitLabel } from "@/lib/estimate-hub"
import { optionsHrefFor } from "@/lib/options"

export const metadata: Metadata = {
  title: "Cost estimates for home projects",
  description: "Pick a home project to see its cost estimate page.",
  alternates: { canonical: "/estimate" },
}

export default function EstimateHub(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <Suspense fallback={null}>
        <JobRedirect searchParams={props.searchParams} />
      </Suspense>
      <SiteHeader />
      <main className="mx-auto grid max-w-[1280px] min-w-0 gap-6 px-5 py-10 lg:grid-cols-12 lg:px-10 [&>*]:min-w-0">
        <div className="lg:col-span-12">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Projects" }]} />
        </div>
        <header className="lg:col-span-8">
          <h1 className="font-display text-[36px] leading-tight font-extrabold lg:text-[44px]">Cost estimates</h1>
          <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">Pick the project you are planning. Each page has its own cost estimate and guide.</p>
        </header>
        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-3 lg:gap-6">
          {projectList.map((project) => (
            <li key={project.type} className="min-w-0">
              <Link href={`/${project.guideSlug}`} className="flex h-full min-h-11 flex-col rounded-[1.25rem] border border-line bg-white p-5 shadow-sm hover:border-brick/40">
                <h2 className="font-display text-[21px] font-bold">{project.name}</h2>
                <span className="mono mt-1 text-[13px] text-ink-mute">{hubUnitLabel(project)}</span>
                <p className="mt-2 text-[15px] leading-snug text-ink-soft">{project.lede}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-[15px] lg:col-span-8">
          Sample estimates: <Link href="/estimates" className="font-semibold text-brick underline underline-offset-4">Sample estimates</Link>
          {" · "}
          By city: <Link href="/locations" className="font-semibold text-brick underline underline-offset-4">estimates by city</Link>.
        </p>
      </main>
      <SiteFooter />
    </>
  )
}

/** No-JS job picker lands on /estimate?job=.... Until an options intake exists, that opens the project's comparison content. */
async function JobRedirect({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const job = typeof params.job === "string" ? params.job : ""
  const picked = projectList.find((project) => project.type === job)
  if (picked) redirect(optionsHrefFor(picked.type))
  return null
}
