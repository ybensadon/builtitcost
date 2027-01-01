import Image from "next/image"
import Link from "next/link"
import { planFor } from "@/data/plans"
import { PRICE_AS_OF } from "@/data/prices"
import { floorMaterialLabel, projectMeta, tierLabel } from "@/data/projects"
import { projectSizeLabel } from "@/lib/size-label"
import { buyPackages } from "@/lib/waste-copy"
import { Disclaimer } from "@/components/disclaimer"
import { DimensionSketch } from "@/components/dimension-sketch"
import { FinancingCalculator } from "@/components/financing-calculator"
import { PrintButton } from "@/components/print-button"
import { ProjectPhoto } from "@/components/project-photo"
import { RemodelRoiPanel } from "@/components/remodel-roi-panel"
import { formatMoney, formatPercent, formatQty, formatUnitPrice } from "@/lib/format"
import { pickProjectPhoto } from "@/lib/project-photo"
import { siteUrl } from "@/lib/site"
import type { EstimateInput, EstimateLine, FaqItem } from "@/lib/types"
import { formatInstalledRange, installedCaption } from "@/lib/labor"

export function EstimateDocument({
  title,
  input,
  lines,
  materialTotal,
  laborLow,
  laborHigh,
  laborBasis,
  floorArea,
  regionLabel,
  multiplier,
  narrative,
  faq = [],
  indexable = true,
  noindexReason = "",
  slug = "",
}: {
  title: string
  input: EstimateInput
  lines: EstimateLine[]
  materialTotal: number
  laborLow: number
  laborHigh: number
  laborBasis: string
  floorArea: number
  regionLabel: string
  multiplier: number
  narrative?: string
  faq?: FaqItem[]
  indexable?: boolean
  noindexReason?: string
  slug?: string
}) {
  const project = projectMeta(input.projectType)
  const plan = planFor(input.projectType)
  const timeline = plan.timeline(floorArea, input.tier)
  const groups = new Map<string, EstimateLine[]>()
  for (const line of lines) {
    const list = groups.get(line.category) ?? []
    list.push(line)
    groups.set(line.category, list)
  }
  const paragraphs = narrative?.split(/\n\n/).filter(Boolean) ?? []
  const photo = pickProjectPhoto(input.projectType, input.variant || "", slug || title, undefined, input.floorMaterial)
  const pageUrl = slug ? `${siteUrl()}/estimates/${slug}` : ""
  const subject = {
    projectType: input.projectType,
    lengthFt: input.lengthFt,
    widthFt: input.widthFt,
    heightFt: input.heightFt,
    variant: input.variant || "",
    floorArea,
  }

  return (
    <article className="grid min-w-0 gap-8">
      <header className="grid gap-3">
        <p className="text-sm font-medium tracking-wide text-primary uppercase">
          {project.name} · {tierLabel[input.tier]} · {Math.round(floorArea).toLocaleString("en-US")} sq ft
        </p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="max-w-3xl text-3xl leading-tight sm:text-4xl">{title}</h1>
          <PrintButton />
        </div>
        {!indexable ? (
          <p className="rounded-lg border border-border bg-accent px-3 py-2 text-sm">
            This page is marked noindex. {noindexReason}
          </p>
        ) : null}
      </header>

      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Estimated installed cost" value={formatInstalledRange(materialTotal, laborLow, laborHigh)} detail={installedCaption(input.projectType)} />
        <Stat label="Materials" value={formatMoney(materialTotal)} detail="Itemized below" />
        <Stat label="Labor range" value={`${formatMoney(laborLow)}–${formatMoney(laborHigh)}`} detail={`Per ${laborBasis}.`} />
        <Stat label="Region" value={regionLabel} detail={multiplier === 1 ? "National average" : `${multiplier}× price adjustment`} />
        <Stat
          label={showsFloor(input.projectType) ? "Floor" : "Size"}
          value={showsFloor(input.projectType) ? floorMaterialLabel[input.floorMaterial] : projectSizeLabel(input, floorArea)}
          detail={input.city && input.state ? `${input.city}, ${input.state}` : "Location not set"}
        />
      </dl>

      <Disclaimer />

      {input.sharePhotos && input.photoIds?.length ? (
        <section>
          <h2 className="text-xl">Project photos</h2>
          <p className="mt-1 text-sm text-muted-foreground">The person who published this estimate chose to show these photos.</p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {input.photoIds.map((id) => (
              <li key={id}>
                <Image src={`/api/photos/${id}`} alt="Photo shared with this estimate" width={192} height={144} unoptimized className="h-36 w-48 rounded-lg border border-border object-cover" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="no-print grid min-w-0 gap-4 lg:grid-cols-2">
        {photo ? (
          <div className="min-w-0">
            <h2 className="mb-2 text-xl">Photo</h2>
            <ProjectPhoto photo={photo} alt={`${photo.alt}. ${title}`} priority sizes="(max-width: 1024px) 100vw, 50vw" />
          </div>
        ) : null}
        <div className={photo ? "min-w-0" : "min-w-0 lg:col-span-2"}>
          <h2 className="mb-2 text-xl">Sketch</h2>
          <DimensionSketch subject={subject} />
        </div>
      </section>

      {paragraphs.length > 0 ? (
        <section className="grid max-w-3xl gap-4 text-base leading-7">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </section>
      ) : null}

      <section>
        <h2 className="text-2xl">Materials list</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          Net quantity is the measured amount. Order quantity adds the waste factor. Packages round up to a full box, sheet, bundle, or stick, and the line total uses that billed quantity.
        </p>
        <div className="mt-4 grid min-w-0 gap-6">
          {[...groups.entries()].map(([category, group]) => {
            const subtotal = group.reduce((sum, line) => sum + line.lineTotal, 0)
            return (
              <div key={category}>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <h3 className="text-lg">{category}</h3>
                  <p className="text-sm text-muted-foreground">{formatMoney(subtotal)}</p>
                </div>
                <div className="max-w-full min-w-0 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <caption className="sr-only">{category} materials</caption>
                    <thead className="bg-muted/70 text-xs tracking-wide text-muted-foreground uppercase">
                      <tr>
                        <th className="px-3 py-2 font-medium">Material</th>
                        <th className="px-3 py-2 font-medium">Net qty</th>
                        <th className="px-3 py-2 font-medium">Waste</th>
                        <th className="px-3 py-2 font-medium">Qty with waste</th>
                        <th className="px-3 py-2 font-medium">Unit</th>
                        <th className="px-3 py-2 font-medium">Unit price</th>
                        <th className="px-3 py-2 font-medium text-right">Line total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.map((line) => (
                        <tr key={line.id} className="border-t border-border align-top">
                          <td className="px-3 py-3">
                            <p className="font-medium">{line.name}</p>
                            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">{line.notes}</p>
                            {line.packages && line.packageLabel ? (
                              <p className="mt-1 text-xs">Buy {buyPackages(line.packages, line.packageLabel)}</p>
                            ) : null}
                          </td>
                          <td className="px-3 py-3 whitespace-nowrap">{formatQty(line.netQuantity)}</td>
                          <td className="px-3 py-3">{formatPercent(line.wasteFactor)}</td>
                          <td className="px-3 py-3 whitespace-nowrap">{formatQty(line.orderQuantity)}</td>
                          <td className="px-3 py-3 whitespace-nowrap">{line.unit}</td>
                          <td className="px-3 py-3 whitespace-nowrap">{formatUnitPrice(line.unitPrice)}</td>
                          <td className="px-3 py-3 text-right font-medium whitespace-nowrap">{formatMoney(line.lineTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-4 text-right text-lg font-medium">Installed {formatInstalledRange(materialTotal, laborLow, laborHigh)}</p>
        <p className="mt-1 text-right text-sm text-muted-foreground">Materials {formatMoney(materialTotal)}. Labor range {formatMoney(laborLow)}–{formatMoney(laborHigh)}.</p>
        <p className="mt-1 text-right text-sm text-muted-foreground">{installedCaption(input.projectType)}.</p>
        <p className="mt-2 text-right text-sm text-muted-foreground">
          Price file dated {PRICE_AS_OF}. {regionLabel} multiplier {multiplier}×.
        </p>
      </section>

      <FinancingCalculator
        mode="compact"
        materialsSubtotal={materialTotal + (laborLow + laborHigh) / 2}
        costHint="Project cost starts as the mid-range installed estimate, materials plus labor. Change it if you want a different amount."
      />
      <RemodelRoiPanel
        projectType={input.projectType}
        tier={input.tier}
        variant={input.variant}
        priceRegionId={input.regionId}
        illustrativeCost={materialTotal}
        illustrativeLabel="the material subtotal"
      />

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl">Plan</h2>
          <p className="mt-2 text-sm leading-6">
            <span className="font-medium">{timeline.label}.</span> {timeline.detail}
          </p>
          <ol className="mt-4 grid gap-3">
            {plan.steps.map((step, index) => (
              <li key={step.id} className="rounded-lg border border-border bg-card px-3 py-2">
                <p className="text-sm font-medium">{index + 1}. {step.title}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid content-start gap-4">
          <div>
            <h3 className="text-lg">Permits to check</h3>
            <ul className="mt-2 grid gap-2">
              {plan.permits.map((item) => (
                <li key={item.id} className="text-sm leading-6">
                  <span className="font-medium">{item.title}. </span>
                  {item.detail}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-lg">Tools</h3>
            <p className="mt-2 text-sm leading-6">{plan.tools.join(", ")}.</p>
          </div>
          <div>
            <h3 className="text-lg">Watchouts</h3>
            <ul className="mt-2 list-disc pl-5 text-sm leading-6">
              {plan.watchouts.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {faq.length > 0 ? (
        <section>
          <h2 className="text-2xl">Questions this estimate answers</h2>
          <div className="mt-4 grid gap-4">
            {faq.map((item) => (
              <div key={item.question}>
                <h3 className="text-base font-medium">{item.question}</h3>
                <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <p className="text-sm leading-6">
        Prices come from the price file dated {PRICE_AS_OF}.{" "}
        <Link href="/methodology" className="underline underline-offset-4">
          How we estimate
        </Link>
        .{" "}
        <Link href={`/${project.guideSlug}`} className="underline underline-offset-4">
          Read the {project.name.toLowerCase()} guide
        </Link>
        .
      </p>
      {pageUrl ? <p className="print-only text-sm">Page: {pageUrl}</p> : <p className="print-only text-sm">Unpublished workspace estimate. Price file dated {PRICE_AS_OF}.</p>}
    </article>
  )
}

function showsFloor(type: EstimateInput["projectType"]): boolean {
  return type === "kitchen" || type === "bathroom" || type === "flooring" || type === "basement" || type === "laundry" || type === "office" || type === "closet"
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-3">
      <dt className="text-xs tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1 font-display text-xl leading-tight">{value}</dd>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
    </div>
  )
}
