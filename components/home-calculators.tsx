import Link from "next/link"
import { navGroups, navTools } from "@/data/resources/tool-nav"

/**
 * Every calculator and money tool, grouped, as plain server-rendered links with the same search-phrase names
 * the /tools cards use. Built from the tool registry, so a new tool appears here without a second edit.
 */
export function HomeCalculators() {
  return (
    <section id="calculators" aria-labelledby="calculators-heading" className="mx-auto max-w-[1280px] px-5 pt-16 lg:pt-24 lg:px-10">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">Calculators</div>
          <h2 id="calculators-heading" className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">Quick counts for any part of the job</h2>
        </div>
        <p className="max-w-[400px] text-[16px] text-ink-soft">Type a size, get the quantity with waste counted and rounded up to what you buy.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {navGroups().map((group) => (
          <div key={group.id} className="rounded-[1.25rem] border border-line bg-white p-6 shadow-sm">
            <h3 className="font-display text-[22px] font-bold">{group.label}</h3>
            <ul className="mt-2 [&_a:hover]:text-brick [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:font-medium [&_a]:text-ink">
              {group.tools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={tool.href}>{tool.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <Link href="/tools" className="flex flex-col justify-between rounded-[1.25rem] bg-tape p-6">
          <span className="font-display text-[22px] font-bold">All {navTools.length} calculators and tools</span>
          <span className="mt-6 inline-flex min-h-11 items-center font-semibold">All calculators →</span>
        </Link>
      </div>
    </section>
  )
}
