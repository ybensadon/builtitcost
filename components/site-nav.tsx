"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

/** CLEANUP item 2: four plain nav items and one CTA. Sample estimates moved to the hub and the footer. */
export const NAV_LINKS = [
  { href: "/estimates", label: "Cost estimates", match: ["/estimates"] },
  { href: "/guides", label: "Guides", match: ["/guides", "/methodology"] },
  { href: "/tools", label: "Calculators", match: ["/tools"] },
  { href: "/quote-checker", label: "Check a quote", match: ["/quote-checker"] },
]

/** Pages where an estimator is already on screen, so the header CTA is hidden. */
export const ESTIMATOR_PAGE_PATHS: readonly string[] = ["/estimate", "/roofing-cost", "/interior-painting-cost", "/flooring-cost"]

export function showHeaderCta(pathname: string | null): boolean {
  return !ESTIMATOR_PAGE_PATHS.includes(pathname ?? "")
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
          const active = link.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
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
            {cta ? (
              <Link href="/estimates" className="btn-primary mt-2 min-h-11" onClick={() => setOpen(false)}>
                Estimate a project <span aria-hidden>→</span>
              </Link>
            ) : null}
          </nav>
        </div>
      ) : null}
      {cta ? (
        <Link href="/estimates" className="btn-primary header-cta hidden min-h-11 px-5 text-[15px] whitespace-nowrap sm:inline-flex md:max-lg:px-4">
          Estimate a project <span aria-hidden>→</span>
        </Link>
      ) : null}
    </div>
  )
}
