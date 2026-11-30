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
      className="flex w-full min-w-0 flex-wrap items-center justify-between gap-x-1 gap-y-1 py-1 lg:flex-nowrap"
    >
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-base first:pl-0 last:pr-0 sm:px-3 ${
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
