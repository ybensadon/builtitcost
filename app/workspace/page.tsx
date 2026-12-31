import { Suspense } from "react"
import { SiteHeader } from "@/components/site-chrome"
import { WorkspaceLoader } from "@/components/workspace/loader"

export const metadata = {
  title: "Project workspace",
  description: "Sketch your project, compare quality levels, and see materials and labor costs. Share your plan before you spend.",
  robots: { index: false, follow: false },
}

export default function WorkspacePage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<p className="px-4 py-10 text-sm text-muted-foreground">Opening the workspace…</p>}>
        <WorkspaceLoader searchParams={props.searchParams} />
      </Suspense>
    </>
  )
}
