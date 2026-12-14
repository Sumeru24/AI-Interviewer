"use client"

import { BookOpen, Code2, Lightbulb } from "lucide-react"
import type { InterviewSandbox } from "@/lib/api/interviews"

type ProblemPanelProps = {
  sandbox?: InterviewSandbox | null
}

export function ProblemPanel({ sandbox }: ProblemPanelProps) {
  const description = sandbox?.exercise_description?.trim()
  const language = sandbox?.language?.trim()

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Problem details</h2>
            <p className="mt-0.5 text-xs text-slate-500">The prompt provided during this interview</p>
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {description ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <Code2 className="h-3.5 w-3.5" />
                Coding prompt
              </span>
              {language && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
                  {language}
                </span>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{description}</p>
            </div>
            {sandbox?.initial_code?.trim() && (
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <Code2 className="h-3.5 w-3.5 text-emerald-600" />
                Starter code is available in the Code tab.
              </p>
            )}
          </div>
        ) : (
          <div className="flex h-full min-h-56 items-center justify-center px-6 text-center">
            <div className="max-w-sm">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <Lightbulb className="h-5 w-5" />
              </span>
              <p className="mt-4 text-sm font-semibold text-slate-800">No coding prompt has been shared</p>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">
                This panel will show the actual problem when one is provided by the interviewer. No sample prompt is used.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
