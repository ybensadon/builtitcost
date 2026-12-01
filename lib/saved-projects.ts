import type { EstimateInput } from "@/lib/types"
import { workspaceHref } from "@/lib/planning"

const KEY = "builditcost.projects"

export interface SavedProject {
  id: string
  name: string
  savedAt: string
  materialTotal: number
  input: EstimateInput
}

export function listHref(input: EstimateInput): string {
  const href = workspaceHref(input)
  return href.replace("/workspace?", "/list?")
}

export function readSavedProjects(): SavedProject[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SavedProject[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveProject(project: Omit<SavedProject, "id" | "savedAt">): SavedProject {
  const next: SavedProject = {
    ...project,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
  }
  const all = [next, ...readSavedProjects()].slice(0, 40)
  window.localStorage.setItem(KEY, JSON.stringify(all))
  return next
}

export function removeSavedProject(id: string) {
  const all = readSavedProjects().filter((item) => item.id !== id)
  window.localStorage.setItem(KEY, JSON.stringify(all))
}
