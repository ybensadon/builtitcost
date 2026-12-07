import type { Metadata } from "next"
import Link from "next/link"
import { PRICE_AS_OF } from "@/data/prices"
import { unsplashPhotos } from "@/data/photos"
import { projectList, projectMeta } from "@/data/projects"
import { FaqSection } from "@/components/faq-section"
import { PhotoStartEntry } from "@/components/photo-start"
import { QuickStart } from "@/components/quick-start"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { PhotoCredit, UnsplashPhoto } from "@/components/unsplash-photo"
import { computeEstimate, createInput } from "@/lib/estimate"
import { homeFaqs } from "@/lib/home-faq"
import { formatMoney, formatQty } from "@/lib/format"
import { getEstimate } from "@/lib/estimates-store"
import { planningPlaces, startHref, startInput, typicalSizeRow } from "@/lib/planning"
import type { ProjectType } from "@/lib/types"

const headline = "Concrete calculator and material lists"
const description =
  "Concrete calculator, gravel calculator and paint calculator, plus material lists with waste counted and planning prices from cited public sources."
/** Visible hero copy under the H1. The metadata description above is the search snippet. */
const lede =
  "Pick a project, tell us the size and your city, and get a shopping list with the waste already counted, plus a planning price."

export const metadata: Metadata = {
  title: { absolute: `${headline} · BuildItCost` },
  description,
  alternates: { canonical: "/" },
  openGraph: { title: headline, description, url: "/" },
}

const tiles: { type: ProjectType; photo: keyof typeof unsplashPhotos }[] = [
  { type: "deck", photo: "deck" },
  { type: "fence", photo: "fence" },
  { type: "shed", photo: "shed2" },
  { type: "kitchen", photo: "kitchen" },
  { type: "bathroom", photo: "bath" },
  { type: "painting", photo: "paint" },
  { type: "patio", photo: "patio" },
  { type: "flooring", photo: "floor" },
]

const examples = [
  "shed-build-96-sq-ft-mid-range-missoula-mt-u7r01",
  "deck-boards-224-sq-ft-mid-range-virginia-beach-va-e1k04",
  "wood-fence-50-lin-ft-mid-range-boise-id-f1a09",
]

export default async function HomePage() {
  const faqs = homeFaqs()
  const places = planningPlaces()
  const shed = computeEstimate(createInput("shed", {
    useSketch: false,
    lengthFt: 8,
    widthFt: 12,
    tier: "midrange",
    regionId: places.find((place) => place.city === "Missoula")?.regionId ?? "national",
    city: "Missoula",
    state: "MT",
  }))
  const published = (await Promise.all(examples.map((slug) => getEstimate(slug).catch(() => null)))).filter((item) => item != null)

  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <div className="blueprint absolute inset-0 opacity-60 [mask-image:linear-gradient(180deg,#000_30%,transparent)]" />
          <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-5 pt-10 pb-16 lg:grid-cols-[1.2fr_.9fr] lg:gap-14 lg:px-10 lg:pt-16 lg:pb-24">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-tape/50 bg-tape-soft px-3.5 py-1.5 text-[13px] font-medium text-tape-deep">
                <span className="size-1.5 rounded-full bg-tape" />
                Free · No account · Prices dated {PRICE_AS_OF}
              </div>
              <h1 className="mt-5 font-display text-[44px] leading-[1.02] font-extrabold text-balance sm:text-[56px] lg:text-[68px]">
                Count the materials before you <span className="tick-under">spend a dime.</span>
              </h1>
              <p className="mt-5 max-w-[540px] text-[18px] leading-relaxed text-ink-soft lg:text-[19px]">{lede}</p>
              <QuickStart places={places} />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">
                <span className="mr-1 text-ink-mute">Try:</span>
                {(["deck", "fence", "shed", "kitchen", "bathroom"] as ProjectType[]).map((type) => (
                  <Link key={type} href={startHref({ type })} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3.5 font-medium">{projectMeta(type).name}</Link>
                ))}
                <Link href="#projects" className="inline-flex min-h-11 items-center px-3.5 font-semibold text-brick">All 26 projects →</Link>
              </div>
              <div className="mt-6 max-w-[680px]">
                <PhotoStartEntry />
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-[5/6] max-h-[640px] w-full overflow-hidden rounded-[1.75rem] shadow-[0_24px_48px_-18px_rgba(35,26,20,.35)] lg:aspect-[4/5]">
                <UnsplashPhoto photo={unsplashPhotos.shed2} width={1100} height={1300} className="size-full object-cover" linked corner="start" alt="A small blue backyard shed" />
              </div>
              <div className="absolute -left-2 bottom-8 w-[320px] -rotate-2 lg:-left-10 lg:w-[390px]">
                <div className="receipt mt-[9px] rounded-b-md px-5 pt-5 pb-4 shadow-[0_24px_48px_-18px_rgba(35,26,20,.35)]">
                  <div className="flex items-center justify-between">
                    <div className="font-display text-[15px] font-bold">Your shopping list</div>
                    <span className="mono text-[11px] text-ink-mute">8×12 ft shed</span>
                  </div>
                  <ul className="mt-3 space-y-2 text-[13.5px]">
                    {shed.lines.slice(0, 4).map((line) => (
                      <li key={line.id} className="flex items-baseline gap-2">
                        <span className="min-w-0 leading-snug">{line.name.replace(/,.*$/, "")}</span>
                        <span className="leader" />
                        <span className="mono shrink-0 text-[12px] whitespace-nowrap text-ink-soft">{line.packages ? `${line.packages} ${line.packageLabel}` : `${formatQty(line.billedQuantity)} ${line.unit === "lin ft" ? "lin. ft" : line.unit}`}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-end justify-between border-t border-dashed border-line pt-3">
                    <div>
                      <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Materials</div>
                      <div className="mono font-display text-[28px] leading-none font-extrabold">{formatMoney(shed.materialTotal)}</div>
                    </div>
                    <div className="text-right text-[11px] leading-snug text-ink-mute">Missoula, MT<br />labor shown separately</div>
                  </div>
                </div>
              </div>
              <div className="absolute -right-2 top-10 rotate-2 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm lg:-right-8">
                <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Plan for</div>
                <div className="font-display text-[22px] leading-tight font-bold">2–4 days</div>
                <div className="text-[12px] text-ink-soft">two people stand the walls</div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-white/60">
          <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-8 gap-y-4 px-5 py-5 text-[14px] lg:grid-cols-4 lg:px-10">
            {[
              ["Free, no account", "A draft stays in your browser"],
              ["Dated price file", `${PRICE_AS_OF}, by region`],
              ["Waste counted per line", "Rounded to boxes, sheets, bundles"],
              ["No contact info needed", "No name or email for the quick estimate"],
            ].map(([title, copy]) => (
              <div key={title} className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sage-soft text-sage">✓</span>
                <span><b className="font-semibold">{title}</b><br /><span className="text-ink-soft">{copy}</span></span>
              </div>
            ))}
          </div>
        </section>

        <section id="projects" className="mx-auto max-w-[1280px] px-5 pt-20 lg:px-10">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">Step 1</div>
              <h2 className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">What are you tackling?</h2>
            </div>
            <p className="max-w-[400px] text-[16px] text-ink-soft">Each price is the materials-only subtotal for a typical size, mid-range, national average.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {tiles.map(({ type, photo }) => {
              const meta = projectMeta(type)
              const row = typicalSizeRow(type)
              const estimate = computeEstimate(startInput({ type }))
              return (
                <div key={type} className="relative overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-sm">
                <Link href={startHref({ type })} className="block">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <UnsplashPhoto photo={unsplashPhotos[photo]} width={700} height={520} className="size-full object-cover" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-[22px] font-bold">{meta.name}</h3>
                    <p className="mt-1 text-[14px] leading-snug text-ink-soft">{meta.lede}</p>
                    <div className="mt-4 border-t border-line pt-3">
                      <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">About</div>
                      <div className="mono text-[18px] font-semibold">{formatMoney(estimate.materialTotal)} <span className="text-[12px] font-normal text-ink-mute">materials</span></div>
                      <div className="text-[12.5px] text-ink-mute">{row.label}</div>
                    </div>
                  </div>
                </Link>
                <PhotoCredit photo={unsplashPhotos[photo]} className="absolute top-0 right-0" />
                </div>
              )
            })}
          </div>
          <div className="mt-8 flex flex-wrap gap-2 text-[14.5px]">
            <span className="mr-1 py-2 text-ink-mute">Also:</span>
            {projectList.filter((project) => !tiles.some((tile) => tile.type === project.type)).map((project) => (
              <Link key={project.type} href={`/${project.guideSlug}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 font-medium">{project.name}</Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-10">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-sand px-6 py-12 lg:px-14 lg:py-16">
            <div className="ruler absolute top-0 right-0 left-0" />
            <div className="mx-auto max-w-[640px] text-center">
              <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">How it works</div>
              <h2 className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">From idea to shopping list in three steps</h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3 lg:gap-8">
              {[
                ["1", "Pick it and size it", "Choose a project, type the size or draw it on a one-foot grid, and pick the nearest city."],
                ["2", "Get a list you can shop from", "Every line shows what you measured, the waste, and what to actually buy: boxes, sheets, bundles, sticks."],
                ["3", "Tweak it, print it, take it", "Swap a material, change a quantity, preview it in 3D, then print the list or share a link. No sign-in."],
              ].map(([n, title, copy]) => (
                <div key={n} className="rounded-[1.25rem] border border-line bg-white p-7 shadow-sm">
                  <div className="grid size-11 place-items-center rounded-full bg-ink font-display text-[20px] font-bold text-white">{n}</div>
                  <h3 className="mt-5 font-display text-[24px] font-bold">{title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {published.length > 0 ? (
          <section className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-10">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">From the library</div>
                <h2 className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">Start from a list that is already built</h2>
              </div>
              <Link href="/estimates" className="font-semibold text-brick">Browse the library →</Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
              {published.map((item) => (
                <Link key={item.slug} href={`/estimates/${item.slug}`} className="block overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-sm">
                  <div className="p-6">
                    <div className="text-[11.5px] font-semibold tracking-[.09em] text-brick uppercase">{item.projectType} · {item.tier === "midrange" ? "Mid-range" : item.tier}</div>
                    <h3 className="mt-1.5 font-display text-[24px] leading-tight font-bold">{item.title}</h3>
                    <div className="mt-0.5 text-[14px] text-ink-mute">{item.city}, {item.state}</div>
                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4">
                      <div>
                        <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Materials</div>
                        <div className="mono text-[19px] font-semibold">{formatMoney(item.materialTotal)}</div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Labor, if hired</div>
                        <div className="mono mt-1.5 text-[14px] text-ink-soft">{formatMoney(item.laborLow)}–{formatMoney(item.laborHigh)}</div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-10">
          <FaqSection
            title="What people ask first"
            intro="Straight answers, no sales pitch."
            items={faqs}
          />
        </section>

        <section className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-10">
          <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[1.75rem] bg-tape px-7 py-12 lg:flex-row lg:items-center lg:px-16 lg:py-16">
            <div className="ruler absolute right-0 bottom-0 left-0 rotate-180 opacity-40" />
            <div>
              <h2 className="max-w-[640px] font-display text-[36px] leading-[1.03] font-extrabold lg:text-[48px]">Know what to buy before you walk into the store.</h2>
              <p className="mt-3 text-[17px] text-ink/75">Three questions. One shopping list. Free.</p>
            </div>
            <Link href="/start" className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-ink px-8 py-4 text-[17px] font-semibold text-white">Start a project →</Link>
          </div>
          <p className="mt-8 text-sm text-ink-soft">
            Financing math is on the <Link className="text-brick underline" href="/tools/financing-calculator">payment calculator</Link>.
            Published resale figures are on <Link className="text-brick underline" href="/tools/remodel-roi">resale value</Link>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
