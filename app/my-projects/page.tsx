"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { computeEstimate } from "@/lib/estimate"
import { formatInstalledRange, installedCaption } from "@/lib/labor"
import { listHref, readSavedProjects, removeSavedProject, type SavedProject } from "@/lib/saved-projects"

export default function MyProjectsPage() {
  const [projects, setProjects] = useState<SavedProject[]>([])
  useEffect(() => {
    // Saved projects live in localStorage, which is unavailable during the server render.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate device-only saved projects after mount
    setProjects(readSavedProjects())
  }, [])
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1280px] px-5 py-10 lg:px-10">
        <h1 className="font-display text-4xl font-extrabold">My projects</h1>
        <p className="mt-3 max-w-xl text-ink-soft">Saved on this device only. Nothing here is an account, and nothing is sent to a server.</p>
        {projects.length === 0 ? (
          <p className="mt-8">
            No saved lists yet. <Link href="/start" className="font-semibold text-brick">Start a project</Link>.
          </p>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id} className="rounded-2xl border border-line bg-white p-5">
                <h2 className="font-display text-2xl font-bold">{project.name}</h2>
                <p className="mono mt-1 text-lg">{(() => { const estimate = computeEstimate(project.input); return formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh) })()}</p>
                <p className="mt-1 text-sm text-ink-mute">{installedCaption(project.input.projectType)}</p>
                <p className="mt-1 text-sm text-ink-mute">{new Date(project.savedAt).toLocaleString()}</p>
                <div className="mt-4 flex gap-3">
                  <Link href={listHref(project.input)} className="inline-flex min-h-11 items-center text-[16px] font-semibold text-brick">Open</Link>
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center text-[16px]"
                    onClick={() => {
                      removeSavedProject(project.id)
                      setProjects(readSavedProjects())
                    }}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
