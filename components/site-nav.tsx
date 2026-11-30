"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const LINKS = [
  { href: "/estimates", label: "Estimates" },
  { href: "/tools", label: "Tools" },
  { href: "/guides", label: "Guides" },
  { href: "/resources", label: "Resources" },
]

export function SiteNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Primary"
      className="flex w-full max-w-full flex-nowrap items-center gap-1 overflow-x-auto overscroll-x-contain border-t border-border/70 py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-md px-3 text-base ${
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
