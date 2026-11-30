"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const LINKS = [
  { href: "/estimates", label: "Estimates" },
  { href: "/tools", label: "Tools" },
  { href: "/quote-checker", label: "Quote check", narrow: "Quotes" },
  { href: "/guides", label: "Guides" },
]

export function SiteNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Primary"
      className="flex w-full min-w-0 flex-nowrap items-end justify-between lg:gap-x-1"
    >
      {LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`nav-link inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-0 text-[16px] first:pl-0 last:pr-0 sm:px-3 sm:text-base ${
              active ? "is-active font-medium text-primary" : "text-foreground"
            }`}
          >
            {link.narrow ? (
              <>
                <span className="max-[379px]:hidden">{link.label}</span>
                <span className="hidden max-[379px]:inline">{link.narrow}</span>
              </>
            ) : (
              link.label
            )}
          </Link>
        )
      })}
    </nav>
  )
}
