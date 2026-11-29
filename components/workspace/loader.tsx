import { getEstimate } from "@/lib/estimates-store"
import { projectList } from "@/data/projects"
import { Workspace } from "@/components/workspace/workspace"
import type { ProjectType } from "@/lib/types"

export async function WorkspaceLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const from = typeof params.from === "string" ? params.from : ""
  const typeParam = typeof params.type === "string" ? params.type : ""
  const tabParam = typeof params.tab === "string" ? params.tab : ""
  const defaultType = projectList.some((project) => project.type === typeParam)
    ? (typeParam as ProjectType)
    : undefined

  let copied: Awaited<ReturnType<typeof getEstimate>> = null
  let failed = false
  if (from) {
    try {
      copied = await getEstimate(from)
    } catch {
      failed = true
    }
  }

  if (failed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-4 text-sm">The saved estimate could not be loaded. You can still start from a blank project.</p>
        <Workspace initial={null} defaultType={defaultType} source={null} initialTab={tabParam} />
      </div>
    )
  }

  if (copied) {
    return <Workspace initial={copied.input} source={{ title: copied.title, slug: copied.slug }} initialTab={tabParam} />
  }

  return <Workspace initial={null} defaultType={defaultType} source={null} initialTab={tabParam} />
}
