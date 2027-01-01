import type { Metadata } from "next"
import Link from "next/link"
import { unsplashPhotos } from "@/data/photos"
import { projectList, projectMeta } from "@/data/projects"
import { FaqSection } from "@/components/faq-section"
import { HomeCalculators } from "@/components/home-calculators"
import { HomeGuides } from "@/components/home-guides"
import { PhotoStartEntry } from "@/components/photo-start"
import { QuickStart } from "@/components/quick-start"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { HomeSavedBar } from "@/components/visualizer/saved-bar"
import { visualizerEnabled } from "@/lib/visualizer/config"
import { PhotoCredit, UnsplashPhoto } from "@/components/unsplash-photo"
import { computeEstimate, createInput } from "@/lib/estimate"
import { homeFaqs } from "@/lib/home-faq"
import { formatMoney } from "@/lib/format"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import { getEstimate } from "@/lib/estimates-store"
import { planningPlaces, startInput, typicalSizeRow } from "@/lib/planning"
import type { ProjectType } from "@/lib/types"
import { HOME_AND_TOOLS_INDEX_UPDATED } from "@/lib/dates"
import { webPageLd } from "@/lib/jsonld"

const headline = "Project cost calculator: materials and labor"
const description =
  "Measure twice. Spend once. Unbiased, pro-level planning so your home project fits your needs and your budget."
/** Visible hero copy under the H1. The metadata description above is the search snippet. */
const lede =
  "Unbiased, pro-level planning so your project fits your needs and your budget."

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
    lengthFt: 12,
    widthFt: 16,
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd({ name: headline, path: "/", modified: HOME_AND_TOOLS_INDEX_UPDATED })) }} />
        {visualizerEnabled() ? <HomeSavedBar /> : null}
        <section className="relative overflow-hidden">
          <div className="blueprint absolute inset-0 opacity-60 [mask-image:linear-gradient(180deg,#000_30%,transparent)]" />
          <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-5 pt-10 pb-16 lg:grid-cols-[1.2fr_.9fr] lg:gap-14 lg:px-10 lg:pt-16 lg:pb-24">
            <div>
              <h1 className="font-display text-[44px] leading-[1.02] font-extrabold text-balance sm:text-[56px] lg:text-[68px]">
                Measure twice. <span className="tick-under">Spend once.</span>
              </h1>
              <p className="mt-5 max-w-[540px] text-[18px] leading-relaxed text-ink-soft lg:text-[19px]">{lede}</p>
              <QuickStart />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">
                <span className="mr-1 text-ink-mute">Try:</span>
                {(["deck", "fence", "shed", "kitchen", "bathroom"] as ProjectType[]).map((type) => (
                  <Link key={type} href={`/${projectMeta(type).guideSlug}`} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-3.5 py-2 text-[16px] font-medium">{projectMeta(type).name}</Link>
                ))}
                <Link href="#projects" className="inline-flex min-h-12 items-center px-3.5 font-semibold text-brick">All projects →</Link>
              </div>
              <div className="mt-6 max-w-[680px]">
                <PhotoStartEntry />
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-[5/6] max-h-[640px] w-full overflow-hidden rounded-[1.75rem] shadow-[0_24px_48px_-18px_rgba(35,26,20,.35)] lg:aspect-[4/5]">
                <UnsplashPhoto photo={unsplashPhotos.shed2} width={1100} height={1300} className="size-full object-cover" linked corner="start" alt="A small blue backyard shed" />
              </div>
              <div className="absolute -left-2 bottom-8 w-[min(340px,calc(100%-8px))] -rotate-2 lg:-left-10 lg:w-[420px]">
                <div className="receipt mt-[9px] rounded-b-md px-5 pt-5 pb-4 shadow-[0_24px_48px_-18px_rgba(35,26,20,.35)]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-display text-[15px] font-bold">Your options</div>
                    <span className="mono text-[11px] text-ink-mute">12×16 ft shed</span>
                  </div>
                  <ul className="mt-3 space-y-2 text-[13.5px]">
                    <li>
                      <div className="leading-snug">Prefab, installed</div>
                      <div className="mono text-[12px] text-ink-soft">$1,900–$5,800 · HomeGuide</div>
                    </li>
                    <li>
                      <div className="leading-snug">Custom-built</div>
                      <div className="mono text-[12px] text-ink-soft">$4,800–$28,800 · HomeGuide</div>
                    </li>
                    <li>
                      <div className="leading-snug">Stick-built plan, Missoula</div>
                      <div className="mono text-[12px] whitespace-nowrap text-ink-soft">{formatInstalledRange(shed.materialTotal, shed.laborLow, shed.laborHigh)}</div>
                    </li>
                  </ul>
                  <div className="mt-3 border-t border-dashed border-line pt-3">
                    <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Installed</div>
                    <div className="mono font-display text-[20px] leading-none font-extrabold">{formatInstalledRange(shed.materialTotal, shed.laborLow, shed.laborHigh)}</div>
                    <div className="mt-1 text-[11px] leading-snug text-ink-mute">HomeGuide, Aug 22, 2025. Stick-built plan is Missoula. {installedCaption("shed")}.</div>
                  </div>
                </div>
              </div>
              <div className="absolute right-2 top-10 hidden rotate-2 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm sm:block lg:right-2">
                <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Plan for</div>
                <div className="font-display text-[22px] leading-tight font-bold">2–4 days</div>
                <div className="text-[12px] text-ink-soft">two people stand the walls</div>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-10 lg:pt-24">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">Step 1</div>
              <h2 className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">Explore projects</h2>
            </div>
            <p className="max-w-[400px] text-[16px] text-ink-soft">Choose a project to see its costs and options.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {tiles.map(({ type, photo }) => {
              const meta = projectMeta(type)
              const row = typicalSizeRow(type)
              const estimate = computeEstimate(startInput({ type }))
              return (
                <div key={type} className="relative overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-sm">
                <Link href={`/${meta.guideSlug}`} className="block">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <UnsplashPhoto photo={unsplashPhotos[photo]} width={700} height={520} className="size-full object-cover" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-[22px] font-bold">{meta.name}</h3>
                    <p className="mt-1 text-[14px] leading-snug text-ink-soft">{type === "deck" ? "Build a new deck or keep the frame and replace the boards." : meta.lede}</p>
                    <div className="mt-4 border-t border-line pt-3">
                      <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Installed</div>
                      <div className="mono text-[16px] font-semibold"><span className="whitespace-nowrap">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</span></div>
                      <div className="text-[12.5px] text-ink-mute">{row.label}</div>
                      <div className="text-[12px] text-ink-mute">{installedCaption(type)}</div>
                    </div>
                  </div>
                </Link>
                <PhotoCredit photo={unsplashPhotos[photo]} className="absolute top-0 right-0" />
                </div>
              )
            })}
          </div>
          <div className="mt-8 flex flex-wrap gap-2 text-[16px]">
            <span className="mr-1 py-2 text-ink-mute">Also:</span>
            {projectList.filter((project) => !tiles.some((tile) => tile.type === project.type)).map((project) => (
              <Link key={project.type} href={`/${project.guideSlug}`} className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 py-2 font-medium">{project.name}</Link>
            ))}
          </div>
        </section>

        <HomeCalculators />

        <HomeGuides />

        <section className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-10 lg:pt-24">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-sand px-6 py-12 lg:px-14 lg:py-16">
            <div className="ruler absolute top-0 right-0 left-0" />
            <div className="mx-auto max-w-[640px] text-center">
              <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">How it works</div>
              <h2 className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">From idea to plan in three steps</h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3 lg:gap-8">
              {[
                ["1", "Set your project", "Choose a project, type the size or draw it on a one-foot grid, and pick the nearest city."],
                ["2", "See the cost", "See materials and labor for your project, with every line broken down."],
                ["3", "Compare and save", "Swap materials or quality levels, preview it in 3D, then print the plan or share a link. No sign-in."],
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
          <section className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-10 lg:pt-24">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[13px] font-semibold tracking-[.1em] text-brick uppercase">From the library</div>
                <h2 className="mt-1.5 font-display text-[38px] leading-[1.05] font-extrabold lg:text-[46px]">Start from a sample project</h2>
              </div>
              <Link href="/estimates" className="btn-tertiary">All estimates →</Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
              {published.map((item) => (
                <Link key={item.slug} href={`/estimates/${item.slug}`} className="block overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-sm">
                  <div className="p-6">
                    <div className="text-[11.5px] font-semibold tracking-[.09em] text-brick uppercase">{item.projectType} · {item.tier === "midrange" ? "Mid-range" : item.tier}</div>
                    <h3 className="mt-1.5 font-display text-[24px] leading-tight font-bold">{item.title}</h3>
                    <div className="mt-0.5 text-[14px] text-ink-mute">{item.city}, {item.state}</div>
                    <div className="mt-5 border-t border-line pt-4">
                      <div className="text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">Installed</div>
                      <div className="mono text-[19px] font-semibold">{formatInstalledRange(item.materialTotal, item.laborLow, item.laborHigh)}</div>
                      <div className="mt-1 text-[12.5px] text-ink-mute">Materials {formatMoney(item.materialTotal)} · labor {formatMoney(item.laborLow)}–{formatMoney(item.laborHigh)}</div>
                      <div className="text-[12px] text-ink-mute">{installedCaption(item.projectType)}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-10 lg:pt-24">
          <FaqSection
            title="What people ask first"
            intro="Straight answers, no sales pitch."
            items={faqs}
          />
        </section>

        <section className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-10 lg:pt-24">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-tape px-7 py-12 lg:px-16 lg:py-16">
            <div className="ruler absolute right-0 bottom-0 left-0 rotate-180 opacity-40" />
            <h2 className="max-w-[640px] font-display text-[36px] leading-[1.03] font-extrabold lg:text-[48px]">Measure twice. Spend once.</h2>
            <QuickStart id="footer-job" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
