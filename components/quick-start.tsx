"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { projectList, projectMeta } from "@/data/projects"
import type { ProjectType } from "@/lib/types"

/**
 * Home hero job picker (CLEANUP item 3): one typed choice that routes to the job's cost estimate page.
 * Size and city are entered on the job page only (no canned-size or city dropdowns here).
 * Without JavaScript the form posts to /estimate?job=..., which redirects to the same page.
 */
export function QuickStart({ id = "hero-job" }: { id?: string }) {
  const router = useRouter()
  const [type, setType] = useState<ProjectType | "">("")
  const [error, setError] = useState(false)

  return (
    <form
      action="/estimate"
      method="get"
      className="mt-8 max-w-[680px]"
      onSubmit={(event) => {
        event.preventDefault()
        if (!type) {
          setError(true)
          document.getElementById(id)?.focus()
          return
        }
        router.push(`/${projectMeta(type).guideSlug}`)
      }}
    >
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-2.5 shadow-sm md:flex-row md:items-stretch">
        <label htmlFor={id} className="min-w-0 flex-1 rounded-xl px-4 py-2.5">
          <span className="block text-[11px] font-semibold tracking-[.08em] text-ink-mute uppercase">What are you planning?</span>
          <select
            id={id}
            name="job"
            value={type}
            aria-invalid={error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setType(event.target.value as ProjectType | "")
              setError(false)
            }}
            className="mt-0.5 h-11 w-full bg-transparent text-[17px] font-semibold"
          >
            <option value="">Choose a project</option>
            {projectList.map((item) => (
              <option key={item.type} value={item.type}>{item.name}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-primary whitespace-nowrap px-7" aria-label="See the cost">
          Show cost <span aria-hidden>→</span>
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-[14px] font-medium text-[#9f2d2d]">Choose a project to see its cost.</p>
      ) : null}
    </form>
  )
}
