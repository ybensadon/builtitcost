import Link from "next/link"

const tools: { href: string; label: string }[] = [
  { href: "/quote-checker", label: "Quote checker" },
  { href: "/concrete-slab-cost", label: "Concrete costs" },
  { href: "/tools/concrete-slab", label: "Concrete calculator" },
  { href: "/tools/gravel-calculator", label: "Gravel calculator" },
  { href: "/tools/kitchen-remodel-cost-calculator", label: "Kitchen calculator" },
  { href: "/deck-building-cost", label: "Deck costs" },
  { href: "/kitchen-remodel-cost", label: "Kitchen costs" },
  { href: "/bathroom-remodel-cost", label: "Bathroom costs" },
  { href: "/roofing-cost", label: "Roofing costs" },
]

const guides: { href: string; label: string }[] = [
  { href: "/guides/shed-foundation-cost", label: "Shed foundations" },
  { href: "/guides/concrete-vs-asphalt-driveway", label: "Compare driveways" },
  { href: "/guides/roof-replacement-cost-2000-sq-ft", label: "Roof replacement" },
  { href: "/guides/kitchen-remodel-cost-breakdown", label: "Kitchen breakdown" },
  { href: "/guides/bathroom-remodel-cost-breakdown", label: "Bathroom breakdown" },
  { href: "/guides/deck-boards-joists-and-cost", label: "Deck materials" },
]

/**
 * Direct homepage links to specific tools and high-value guides, so the home page
 * passes authority to those URLs instead of only the broad calculator query.
 */
export function HomeGuides() {
  return (
    <section id="guides" aria-labelledby="guides-heading" className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-10 lg:pt-24">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">Tools and guides</div>
          <h2 id="guides-heading" className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">
            Price a specific job
          </h2>
        </div>
        <p className="max-w-[400px] text-[16px] text-ink-soft">
          Jump to a calculator, a cost page, or a guide. Figures on those pages are AI-assisted planning estimates, not quotes.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <div>
          <h3 className="font-display text-[22px] font-bold">Tools and cost pages</h3>
          <ul className="mt-4 flex flex-wrap gap-2 text-[16px]">
            {tools.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 py-2 font-medium">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-[22px] font-bold">Guides</h3>
          <ul className="mt-4 flex flex-wrap gap-2 text-[16px]">
            {guides.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 py-2 font-medium">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <Link href="/guides" className="inline-flex min-h-11 items-center font-semibold text-brick">
              All guides →
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
