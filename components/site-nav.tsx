"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { projectList } from "@/data/projects"
import { COMPARISON_GUIDES, OPTIONS_HREF, PROJECTS_HREF, QUOTES_HREF } from "@/lib/options"

const PROJECT_PATHS = [
  PROJECTS_HREF,
  "/estimates",
  "/locations",
  ...projectList.map((project) => `/${project.guideSlug}`),
]

const OPTION_PATHS = COMPARISON_GUIDES.map((item) => item.href)

/** Four stage links and one CTA. Calculators and My projects stay in the footer and the mobile menu. */
export const NAV_LINKS = [
  { href: PROJECTS_HREF, label: "Projects", match: PROJECT_PATHS },
  { href: OPTIONS_HREF, label: "Options", match: OPTION_PATHS },
  { href: QUOTES_HREF, label: "Quotes", match: [QUOTES_HREF] },
  { href: "/guides", label: "Guides", match: ["/guides", "/methodology"] },
]

export const MOBILE_SECONDARY_LINKS = [
  { href: "/tools", label: "Calculators" },
  { href: "/my-projects", label: "My projects" },
]

/** Pages where an estimator is already on screen, so the header CTA is hidden. */
export const ESTIMATOR_PAGE_PATHS: readonly string[] = ["/roofing-cost", "/interior-painting-cost", "/flooring-cost"]

export function showHeaderCta(pathname: string | null): boolean {
  return !ESTIMATOR_PAGE_PATHS.includes(pathname ?? "")
}

function pathMatches(pathname: string | null, prefix: string): boolean {
  if (!pathname) return false
  const path = prefix.split("#")[0]
  return pathname === path || pathname.startsWith(`${path}/`)
}

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const cta = showHeaderCta(pathname)

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div className="ml-auto flex items-center gap-2">
      <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 text-[15px] font-medium md:flex md:max-lg:static md:max-lg:ml-auto md:max-lg:translate-x-0 md:max-lg:gap-0 md:max-lg:text-[14px]">
        {NAV_LINKS.map((link) => {
          const active = link.match.some((prefix) => pathMatches(pathname, prefix))
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`nav-item inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 py-2 transition md:max-lg:px-2 ${
                active ? "bg-ink text-white" : "text-ink-soft"
              }`}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
      <button
        ref={buttonRef}
        type="button"
        className="inline-grid size-11 place-items-center rounded-full border border-line bg-white md:hidden"
        aria-expanded={open}
        aria-label="Menu"
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open ? (
        <div className="absolute inset-x-0 top-full border-b border-line bg-paper px-5 py-3 md:hidden">
          <nav aria-label="Primary" className="grid gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {MOBILE_SECONDARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-ink-soft"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {cta ? (
              <Link href={OPTIONS_HREF} className="btn-primary mt-2 whitespace-nowrap" onClick={() => setOpen(false)}>
                See options
              </Link>
            ) : null}
          </nav>
        </div>
      ) : null}
      {cta ? (
        <Link href={OPTIONS_HREF} className="btn-primary header-cta hidden whitespace-nowrap sm:inline-flex">
          See options
        </Link>
      ) : null}
    </div>
  )
}
