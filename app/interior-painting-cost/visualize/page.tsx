import { notFound } from "next/navigation"
import { Suspense } from "react"
import type { PageParams } from "@/components/estimator/estimator-page"
import { SiteHeader } from "@/components/site-chrome"
import { VisualizerPage, visualizerMetadata } from "@/components/visualizer/visualizer-page"
import { visualizerOnFor } from "@/lib/visualizer/config"

export const metadata = visualizerMetadata("painting")

/** noindex, out of the sitemap; 404 when VISUALIZER_ENABLED is off. The session cookie is read inside Suspense. */
export default function Page({ searchParams }: { searchParams: Promise<PageParams> }) {
  if (!visualizerOnFor("painting")) notFound()
  return (
    <Suspense
      fallback={
        <>
          <SiteHeader />
          <main className="mx-auto max-w-[1280px] px-5 py-16 lg:px-10"><p>Opening your previews…</p></main>
        </>
      }
    >
      <Body searchParams={searchParams} />
    </Suspense>
  )
}

async function Body({ searchParams }: { searchParams: Promise<PageParams> }) {
  return <VisualizerPage job="painting" searchParams={await searchParams} />
}
