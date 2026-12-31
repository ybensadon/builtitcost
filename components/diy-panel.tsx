"use client"

import { useState } from "react"
import { diyQuestions, diyVerdict } from "@/lib/diy-check"
import type { ProjectType } from "@/lib/types"

export function DiyPanel({ type }: { type: ProjectType }) {
  const questions = diyQuestions(type)
  const [answers, setAnswers] = useState<Record<string, boolean | undefined>>({})
  const verdict = diyVerdict(questions, answers)
  return (
    <section id="diy" className="rounded-[1.75rem] border border-line bg-white p-6 shadow-sm lg:p-7">
      <h2 className="font-display text-[26px] font-bold">Could you do it yourself?</h2>
      <p className="mt-1 text-[14.5px] text-ink-soft">Yes or no, from this project’s plan, permit note, and watch-outs. Nothing you answer is stored or sent.</p>
      <ol className="mt-5 space-y-4">
        {questions.map((question, index) => (
          <li key={question.id}>
            <p className="font-medium">{index + 1}. {question.ask}</p>
            <p className="mt-1 text-[14px] leading-6 text-ink-soft">{question.because}</p>
            <div className="mt-2 flex gap-2">
              {(["Yes", "No"] as const).map((label) => {
                const value = label === "Yes"
                const selected = answers[question.id] === value
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setAnswers((current) => ({ ...current, [question.id]: value }))}
                    className={`min-h-12 rounded-full px-5 py-2 text-[18px] font-semibold ${selected ? "bg-ink text-white" : "border border-line bg-white"}`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
      {verdict ? (
        <div className={`mt-5 rounded-2xl px-4 py-4 ${verdict.title === "Good DIY project" ? "bg-sage-soft" : verdict.title === "Doable with a helper" ? "bg-tape-soft" : "bg-sand"}`}>
          <p className="font-display text-[22px] font-bold">{verdict.title}</p>
          <p className="mt-1 text-[14.5px] leading-6 text-ink-soft">{verdict.detail}</p>
        </div>
      ) : null}
    </section>
  )
}
