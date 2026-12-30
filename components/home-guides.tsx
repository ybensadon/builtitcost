import Link from "next/link"

const tools: { href: string; label: string; name: string }[] = [
  { href: "/quote-checker", label: "Quote checker", name: "Contractor quote checker" },
  { href: "/concrete-slab-cost", label: "Slab cost", name: "Concrete slab cost" },
  { href: "/tools/concrete-slab", label: "Slab calculator", name: "Concrete slab calculator" },
  { href: "/tools/gravel-calculator", label: "Gravel calculator", name: "Gravel calculator" },
  { href: "/tools/kitchen-remodel-cost-calculator", label: "Kitchen calculator", name: "Kitchen remodel cost calculator" },
  { href: "/deck-building-cost", label: "Deck materials", name: "Deck material cost" },
  { href: "/kitchen-remodel-cost", label: "Kitchen remodel", name: "Kitchen remodel cost" },
  { href: "/bathroom-remodel-cost", label: "Bathroom remodel", name: "Bathroom remodel cost" },
  { href: "/roofing-cost", label: "Roofing materials", name: "Roofing material cost" },
]

const guides: { href: string; label: string; name: string }[] = [
  { href: "/guides/shed-foundation-cost", label: "Foundation cost", name: "Shed foundation cost" },
  { href: "/guides/concrete-vs-asphalt-driveway", label: "Driveway cost", name: "Asphalt vs. concrete driveway cost" },
  { href: "/guides/roof-replacement-cost-2000-sq-ft", label: "Replacement cost", name: "2,000 sq ft roof replacement cost" },
  { href: "/guides/kitchen-remodel-cost-breakdown", label: "Kitchen breakdown", name: "Kitchen remodel cost breakdown" },
  { href: "/guides/bathroom-remodel-cost-breakdown", label: "Bathroom breakdown", name: "Bathroom remodel cost breakdown" },
  { href: "/guides/deck-boards-joists-and-cost", label: "Deck boards", name: "Deck boards, joists, and cost" },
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
                <Link href={item.href} aria-label={item.name} title={item.name} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 py-2 font-medium">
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
                <Link href={item.href} aria-label={item.name} title={item.name} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 py-2 font-medium">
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
