import Link from "next/link"
import { projectList } from "@/data/projects"
import { SITE_NAME } from "@/lib/site"

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/80 bg-[#f7f3ea]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <Link href="/" className="group flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground" aria-hidden>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 18h16M6 18V8h3.5v10M13 18V6h3.5v12" />
            </svg>
          </span>
          <span className="font-display text-xl leading-none tracking-tight">{SITE_NAME}</span>
        </Link>
        <nav className="flex items-center gap-1 text-base sm:gap-2 sm:text-sm" aria-label="Primary">
          <Link className="inline-flex min-h-11 items-center rounded-md px-2.5 hover:bg-muted" href="/workspace">
            New project
          </Link>
          <Link className="inline-flex min-h-11 items-center rounded-md px-2.5 hover:bg-muted" href="/estimates">
            Estimates
          </Link>
          <Link className="hidden min-h-11 items-center rounded-md px-2.5 hover:bg-muted sm:inline-flex" href="/#guides">
            Guides
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-border bg-[#ebe4d6]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2">
        <div>
          <p className="font-display text-lg">{SITE_NAME}</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Sketch the work, count the materials, and publish a page you can share.
          </p>
        </div>
        <div>
          <p className="text-sm font-medium">Project guides</p>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {projectList.map((project) => (
              <li key={project.type}>
                <Link className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href={`/${project.guideSlug}`}>
                  {project.guideTitle.replace(" material cost", "").replace(" cost", "")}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
