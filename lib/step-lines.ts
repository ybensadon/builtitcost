import type { EstimateLine } from "@/lib/types"

export interface StepRef {
  id: string
  title: string
  detail: string
}

/** Attach each line to the step title that names its category or material. */
export function linesByStep(steps: StepRef[], lines: EstimateLine[]): Map<string, EstimateLine[]> {
  const grouped = new Map<string, EstimateLine[]>(steps.map((step) => [step.id, []]))
  for (const line of lines) {
    let best: StepRef | null = null
    let bestScore = 0
    for (const step of steps) {
      const words = wordsOf(step.title)
      const hay = `${line.category} ${line.name}`.toLowerCase()
      const score = words.filter((word) => hay.includes(word)).length
      if (score > bestScore) {
        best = step
        bestScore = score
      }
    }
    if (best) grouped.get(best.id)?.push(line)
  }
  return grouped
}

function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !STOP.has(word))
}

const STOP = new Set(["with", "from", "that", "this", "then", "your", "have", "will", "they", "them", "into", "over", "after", "before", "about", "each"])
