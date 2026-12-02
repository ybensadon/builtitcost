import type { Metadata } from "next"
import { Suspense } from "react"
import { Wizard } from "@/components/wizard"

export const metadata: Metadata = {
  title: "Start a project",
  description: "Four questions: the project, the size, the city, and the finish. Then a shopping list. No account.",
  alternates: { canonical: "/start" },
  robots: { index: false, follow: true },
}

export default function StartPage() {
  return (
    <Suspense fallback={<p className="px-5 py-10">Opening the questions…</p>}>
      <Wizard />
    </Suspense>
  )
}
