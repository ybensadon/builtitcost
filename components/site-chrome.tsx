import Link from "next/link"
import { unsplashPhotos, creditHref, creditName, unsplashHref } from "@/data/photos"
import { footerTools } from "@/data/resources/tool-nav"
import { SiteNav } from "@/components/site-nav"
import { SITE_NAME } from "@/lib/site"

function LogoMark() {
  return (
    <span className="inline-grid size-9 place-items-center rounded-[10px] bg-brick text-white shadow-[inset_0_-3px_0_rgba(0,0,0,.18)]" aria-hidden>
      <svg viewBox="0 0 24 24" className="size-[19px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3v16h16" />
        <path d="M5 8h3M5 13h3M10 19v-3M15 19v-3" />
        <path d="M11 11l7-7" stroke="#F4B73D" />
      </svg>
    </span>
  )
}

export function SiteHeader() {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-5 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 font-display text-[21px] font-bold tracking-tight text-ink">
          <LogoMark />
          {SITE_NAME}
        </Link>
        <SiteNav />
      </div>
    </header>
  )
}

/** leaveBarRoom adds bottom padding so the Unsplash credit can scroll above the mobile materials bar. */
export function SiteFooter({ leaveBarRoom = false }: { leaveBarRoom?: boolean } = {}) {
  const photos = Object.values(unsplashPhotos)
  return (
    <footer className={`no-print mt-24 bg-night text-white${leaveBarRoom ? " max-lg:pb-[calc(7rem+env(safe-area-inset-bottom))]" : ""}`}>
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-14 md:grid-cols-3 lg:grid-cols-12 lg:gap-6 lg:px-10 [&>*]:min-w-0 lg:[&>*]:col-span-2">
        <div className="lg:!col-span-4">
          <div className="flex items-center gap-2.5 font-display text-[21px] font-bold">
            <LogoMark />
            {SITE_NAME}
          </div>
          <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-white/65">
            Measure twice. Spend once. Unbiased, pro-level planning so your project fits your needs and your budget. No account.
          </p>
          <p className="mt-4 max-w-[320px] text-[12px] text-white/45">
            Planning estimates from a dated price file and BLS wage data. Not quotes.
          </p>
        </div>
        <FooterCol title="Plan" links={[
          ["/tools", "All calculators"],
          ["/tools/financing-calculator", "Financing calculator"],
          ["/tools/remodel-roi", "Remodel resale value"],
          ["/quote-checker", "Check a quote"],
          ["/methodology", "How we estimate"],
        ]} />
        <FooterCol title="Learn" links={[
          ["/guides", "Guides"],
          ["/guides/glossary", "Glossary"],
          ["/guides/checklists", "Checklists"],
          ["/guides/permit-basics", "Permit basics"],
          ["/guides/how-to-read-a-quote", "How to read a quote"],
          ["/estimate", "Projects"],
          ["/estimates", "Sample estimates"],
          ["/my-projects", "My projects"],
        ]} />
        <FooterCol title="Popular calculators" links={footerTools().map((tool): [string, string] => [tool.href, tool.name])} />
        <FooterCol title="Popular projects" links={[
          ["/deck-building-cost", "Deck"],
          ["/fence-cost", "Fence"],
          ["/shed-cost", "Shed"],
          ["/kitchen-remodel-cost", "Kitchen remodel"],
          ["/bathroom-remodel-cost", "Bathroom remodel"],
          ["/flooring-cost", "Flooring"],
        ]} />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-2 px-5 py-5 text-[12.5px] text-white/45 lg:px-10">
          <span>© 2026 {SITE_NAME} · Price file dated November 2026</span>
          <nav aria-label="Site information" className="flex flex-wrap gap-x-5 gap-y-1">
            <Link className="inline-flex min-h-6 items-center hover:text-white" href="/about">About</Link>
            <Link className="inline-flex min-h-6 items-center hover:text-white" href="/contact">Contact</Link>
            <Link className="inline-flex min-h-6 items-center hover:text-white" href="/privacy">Privacy</Link>
            <Link className="inline-flex min-h-6 items-center hover:text-white" href="/terms">Terms</Link>
          </nav>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1280px] px-5 py-4 text-[11.5px] leading-relaxed text-white/40 lg:px-10">
          Photos from <a className="inline-flex min-h-6 items-center underline decoration-white/25" href={unsplashHref()}>Unsplash</a> (Unsplash License):{" "}
          {photos.map((photo, index) => (
            <span key={photo.id}>
              {index > 0 ? " · " : null}
              <a className="inline-flex min-h-6 items-center underline decoration-white/25" href={creditHref(photo)}>{creditName(photo)}</a>
            </span>
          ))}
          .
        </p>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="mb-3 font-display font-semibold">{title}</div>
      <ul className="space-y-2 text-[14px] text-white/65 [&_a:hover]:text-white [&_a]:inline-flex [&_a]:min-h-6 [&_a]:items-center">
        {links.map(([href, label]) => (
          <li key={href}><Link href={href}>{label}</Link></li>
        ))}
      </ul>
    </div>
  )
}
