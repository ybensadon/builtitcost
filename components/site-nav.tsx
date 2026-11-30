"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const LINKS = [
  { href: "/estimates", label: "Estimates" },
  { href: "/tools", label: "Tools" },
  { href: "/quote-checker", label: "Quote check" },
  { href: "/guides", label: "Guides" },
  { href: "/resources", label: "Resources" },
]

export function SiteNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Primary"
      className="flex w-full max-w-full flex-wrap items-center gap-1 border-t border-border/70 py-1"
    >
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-md px-3 text-base ${
              active ? "bg-primary/10 font-medium text-primary" : "hover:bg-muted"
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
