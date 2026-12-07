"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

export const NAV_LINKS = [
  { href: "/#projects", label: "Projects", match: ["/"] },
  { href: "/estimates", label: "Sample estimates", match: ["/estimates", "/locations"] },
  { href: "/tools", label: "Calculators", match: ["/tools"] },
  { href: "/quote-checker", label: "Check a quote", match: ["/quote-checker"] },
  { href: "/guides", label: "Guides", match: ["/guides", "/methodology"] },
]

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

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
      <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 text-[15px] font-medium md:flex">
        {NAV_LINKS.map((link) => {
          const active = link.match.some((prefix) =>
            prefix === "/" ? pathname === "/" : pathname === prefix || pathname.startsWith(`${prefix}/`),
          )
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`nav-item inline-flex min-h-11 items-center rounded-full px-3.5 py-2 transition ${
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
            <Link href="/my-projects" className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium" onClick={() => setOpen(false)}>
              My projects
            </Link>
        </nav>
      </div>
      ) : null}
      <Link
        href="/start"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brick py-2.5 pr-4 pl-5 text-[15px] font-semibold text-white shadow-[inset_0_-2px_0_rgba(0,0,0,.2)]"
      >
        <span className="hidden sm:inline">Start a project</span>
        <span className="sm:hidden">Start</span>
        <span aria-hidden>→</span>
      </Link>
    </div>
  )
}
