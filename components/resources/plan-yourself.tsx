import Link from "next/link"
import { getGuide, projectResources } from "@/data/resources"
import { getTool } from "@/data/resources/tools"
import type { ProjectType } from "@/lib/types"

export function PlanYourself({ projectType }: { projectType: ProjectType }) {
  const links = projectResources[projectType]
  const tools = links.tools.map((slug) => getTool(slug)).filter((tool) => tool != null)
  const guides = links.guides.map((slug) => getGuide(slug)).filter((guide) => guide != null)
  if (tools.length === 0 && guides.length === 0) return null

  return (
    <section className="no-print rounded-2xl border border-border bg-card p-5">
      <h2 className="text-2xl">Plan it yourself</h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
        Count the pieces on a calculator, then read the guide that cites the price range. A full estimate still carries waste, packages, and a separate labor line. Before you order materials, use the{" "}
        <Link href="/guides/checklists" className="font-medium text-primary underline-offset-4 hover:underline">checklists</Link>.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {tools.length > 0 ? (
          <div>
            <h3 className="text-lg">Calculators</h3>
            <ul className="mt-2 grid gap-2">
              {tools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`} className="inline-flex min-h-11 items-center text-base font-medium text-primary underline-offset-4 hover:underline">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {guides.length > 0 ? (
          <div>
            <h3 className="text-lg">Guides</h3>
            <ul className="mt-2 grid gap-2">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`} className="inline-flex min-h-11 items-center text-base underline-offset-4 hover:underline">
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
