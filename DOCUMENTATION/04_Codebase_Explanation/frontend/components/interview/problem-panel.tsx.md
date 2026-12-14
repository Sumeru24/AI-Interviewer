# File: `frontend/components/interview/problem-panel.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/problem-panel.tsx`
- Source file line count: 68

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { BookOpen, Code2, Lightbulb } from "lucide-react"` |
| 2 | `import type { InterviewSandbox } from "@/lib/api/interviews"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 10 | Function/export | `ProblemPanel` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import { BookOpen, Code2, Lightbulb } from "lucide-react"` |
| 4 | `import type { InterviewSandbox } from "@/lib/api/interviews"` |
| 5 | `` |
| 6 | `type ProblemPanelProps = {` |
| 7 | `  sandbox?: InterviewSandbox \| null` |
| 8 | `}` |
| 9 | `` |
| 10 | `export function ProblemPanel({ sandbox }: ProblemPanelProps) {` |
| 11 | `  const description = sandbox?.exercise_description?.trim()` |
| 12 | `  const language = sandbox?.language?.trim()` |
| 13 | `` |
| 14 | `  return (` |
| 15 | `    &lt;section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"&gt;` |
| 16 | `      &lt;header className="border-b border-slate-200 px-5 py-4"&gt;` |
| 17 | `        &lt;div className="flex items-center gap-3"&gt;` |
| 18 | `          &lt;span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"&gt;` |
| 19 | `            &lt;BookOpen className="h-4 w-4" /&gt;` |
| 20 | `          &lt;/span&gt;` |
| 21 | `          &lt;div&gt;` |
| 22 | `            &lt;h2 className="text-sm font-semibold text-slate-900"&gt;Problem details&lt;/h2&gt;` |
| 23 | `            &lt;p className="mt-0.5 text-xs text-slate-500"&gt;The prompt provided during this interview&lt;/p&gt;` |
| 24 | `          &lt;/div&gt;` |
| 25 | `        &lt;/div&gt;` |
| 26 | `      &lt;/header&gt;` |
| 27 | `` |
| 28 | `      &lt;div className="min-h-0 flex-1 overflow-y-auto p-5"&gt;` |
| 29 | `        {description ? (` |
| 30 | `          &lt;div className="space-y-5"&gt;` |
| 31 | `            &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 32 | `              &lt;span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"&gt;` |
| 33 | `                &lt;Code2 className="h-3.5 w-3.5" /&gt;` |
| 34 | `                Coding prompt` |
| 35 | `              &lt;/span&gt;` |
| 36 | `              {language && (` |
| 37 | `                &lt;span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600"&gt;` |
| 38 | `                  {language}` |
| 39 | `                &lt;/span&gt;` |
| 40 | `              )}` |
| 41 | `            &lt;/div&gt;` |
| 42 | `            &lt;div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"&gt;` |
| 43 | `              &lt;p className="whitespace-pre-wrap text-sm leading-7 text-slate-700"&gt;{description}&lt;/p&gt;` |
| 44 | `            &lt;/div&gt;` |
| 45 | `            {sandbox?.initial_code?.trim() && (` |
| 46 | `              &lt;p className="flex items-center gap-2 text-xs text-slate-500"&gt;` |
| 47 | `                &lt;Code2 className="h-3.5 w-3.5 text-emerald-600" /&gt;` |
| 48 | `                Starter code is available in the Code tab.` |
| 49 | `              &lt;/p&gt;` |
| 50 | `            )}` |
| 51 | `          &lt;/div&gt;` |
| 52 | `        ) : (` |
| 53 | `          &lt;div className="flex h-full min-h-56 items-center justify-center px-6 text-center"&gt;` |
| 54 | `            &lt;div className="max-w-sm"&gt;` |
| 55 | `              &lt;span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500"&gt;` |
| 56 | `                &lt;Lightbulb className="h-5 w-5" /&gt;` |
| 57 | `              &lt;/span&gt;` |
| 58 | `              &lt;p className="mt-4 text-sm font-semibold text-slate-800"&gt;No coding prompt has been shared&lt;/p&gt;` |
| 59 | `              &lt;p className="mt-1.5 text-xs leading-5 text-slate-500"&gt;` |
| 60 | `                This panel will show the actual problem when one is provided by the interviewer. No sample prompt is used.` |
| 61 | `              &lt;/p&gt;` |
| 62 | `            &lt;/div&gt;` |
| 63 | `          &lt;/div&gt;` |
| 64 | `        )}` |
| 65 | `      &lt;/div&gt;` |
| 66 | `    &lt;/section&gt;` |
| 67 | `  )` |
| 68 | `}` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
