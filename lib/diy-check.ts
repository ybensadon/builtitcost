import { difficulty } from "@/data/difficulty"
import { planFor } from "@/data/plans"
import { projectMeta } from "@/data/projects"
import type { ProjectType } from "@/lib/types"

export interface DiyQuestion {
  id: string
  ask: string
  because: string
  /** What a "no" means. Watch-out questions use ifYes instead. */
  ifNo: "ok" | "helper" | "pro"
  /** When set, answering yes means the watch-out applies. */
  ifYes?: "pro"
  proFor: string
}

export interface DiyVerdict {
  title: "Good DIY project" | "Doable with a helper" | "Consider a pro"
  detail: string
}

/** Four or five yes/no questions taken from the plan's time, permit, and watch-out copy. */
export function diyQuestions(type: ProjectType): DiyQuestion[] {
  const plan = planFor(type)
  const rating = difficulty[type]
  const meta = projectMeta(type)
  const typical = meta.typical[Math.min(1, meta.typical.length - 1)]
  const time = plan.timeline(typical.length * typical.width, "midrange")
  const questions: DiyQuestion[] = [
    {
      id: "time",
      ask: `Can you set aside ${time.label}?`,
      because: time.detail,
      ifNo: "helper",
      proFor: time.label,
    },
    {
      id: "skills",
      ask: "Are you comfortable with this work?",
      because: rating.note,
      ifNo: rating.level === "Hard" ? "pro" : "helper",
      proFor: meta.name.toLowerCase(),
    },
  ]
  const permit = plan.permits[0]
  if (permit) {
    questions.push({
      id: "permit",
      ask: `Will you check “${permit.title}” locally before you buy?`,
      because: permit.detail,
      ifNo: rating.level === "Hard" ? "pro" : "ok",
      proFor: permit.title.toLowerCase(),
    })
  }
  for (const [index, watch] of plan.watchouts.slice(0, 2).entries()) {
    const serious = /engineer|permit|rot|structure|ladder|roof/i.test(watch)
    questions.push({
      id: `watch-${index}`,
      ask: "Does this apply to your job?",
      because: watch,
      ifNo: "ok",
      ifYes: serious ? "pro" : undefined,
      proFor: watch.split(".")[0].slice(0, 80),
    })
  }
  if (questions.length < 4 && plan.permits[1]) {
    questions.push({
      id: "permit-2",
      ask: `Will you also check “${plan.permits[1].title}”?`,
      because: plan.permits[1].detail,
      ifNo: "ok",
      proFor: plan.permits[1].title.toLowerCase(),
    })
  }
  return questions.slice(0, 5)
}

export function diyVerdict(questions: DiyQuestion[], answers: Record<string, boolean | undefined>): DiyVerdict | null {
  if (questions.some((question) => answers[question.id] == null)) return null
  const pro = questions.find((question) => (question.ifYes === "pro" && answers[question.id] === true) || (question.ifNo === "pro" && answers[question.id] === false))
  if (pro) {
    return { title: "Consider a pro", detail: `For ${pro.proFor}. ${pro.because}` }
  }
  const helper = questions.find((question) => question.ifNo === "helper" && answers[question.id] === false)
  if (helper) {
    return { title: "Doable with a helper", detail: helper.because }
  }
  return { title: "Good DIY project", detail: "Your answers line up with the plan’s own notes. This is still a materials list, not a permit or a bid." }
}
