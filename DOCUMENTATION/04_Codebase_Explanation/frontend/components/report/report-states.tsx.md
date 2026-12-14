# File: `frontend/components/report/report-states.tsx`

## 1. File Path

- Repository path: `frontend/components/report/report-states.tsx`
- Source file line count: 516

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import Link from 'next/link';` |
| 2 | `import { cn } from '@/lib/utils';` |
| 3 | `import { TranscriptAppendix } from './interview-report-view';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 35 | Function/export | `Shell` |
| 45 | Function/export | `PrimaryAction` |
| 69 | Function/export | `ReportLoadingState` |
| 86 | Function/export | `ReportIntroState` |
| 198 | Function/export | `ReportGeneratingState` |
| 271 | Function/export | `ReportInsufficientState` |
| 435 | Function/export | `ReportFailedState` |
| 481 | Function/export | `ReportFetchErrorState` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import Link from 'next/link';` |
| 4 | `import {` |
| 5 | `  AlertCircle,` |
| 6 | `  ArrowRight,` |
| 7 | `  Code2,` |
| 8 | `  FileText,` |
| 9 | `  Loader2,` |
| 10 | `  MessageSquare,` |
| 11 | `  RefreshCw,` |
| 12 | `  VolumeX,` |
| 13 | `} from 'lucide-react';` |
| 14 | `import { cn } from '@/lib/utils';` |
| 15 | `import type {` |
| 16 | `  Interview,` |
| 17 | `  InterviewReportEnvelope,` |
| 18 | `  ReportDataAvailability,` |
| 19 | `} from '@/lib/api/interviews';` |
| 20 | `import {` |
| 21 | `  Pill,` |
| 22 | `  ReportCard,` |
| 23 | `  formatReportDate,` |
| 24 | `} from './report-primitives';` |
| 25 | `import { TranscriptAppendix } from './interview-report-view';` |
| 26 | `` |
| 27 | `interface InsufficientDetails {` |
| 28 | `  availability?: Partial&lt;ReportDataAvailability&gt;;` |
| 29 | `  notes?: string[];` |
| 30 | `  question_count?: number;` |
| 31 | `  answered_question_count?: number;` |
| 32 | `  substantive_answer_count?: number;` |
| 33 | `}` |
| 34 | `` |
| 35 | `function Shell({ children }: { children: React.ReactNode }) {` |
| 36 | `  return (` |
| 37 | `    &lt;div className="intelligence-report min-h-full bg-[#F8F8F5] text-[#142235]"&gt;` |
| 38 | `      &lt;div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12"&gt;` |
| 39 | `        {children}` |
| 40 | `      &lt;/div&gt;` |
| 41 | `    &lt;/div&gt;` |
| 42 | `  );` |
| 43 | `}` |
| 44 | `` |
| 45 | `function PrimaryAction({` |
| 46 | `  onClick,` |
| 47 | `  disabled,` |
| 48 | `  icon,` |
| 49 | `  children,` |
| 50 | `}: {` |
| 51 | `  onClick: () =&gt; void;` |
| 52 | `  disabled?: boolean;` |
| 53 | `  icon: React.ReactNode;` |
| 54 | `  children: React.ReactNode;` |
| 55 | `}) {` |
| 56 | `  return (` |
| 57 | `    &lt;button` |
| 58 | `      type="button"` |
| 59 | `      onClick={onClick}` |
| 60 | `      disabled={disabled}` |
| 61 | `      className="inline-flex items-center gap-2 rounded-full bg-[#142235] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D3046] disabled:cursor-not-allowed disabled:opacity-50"` |
| 62 | `    &gt;` |
| 63 | `      {icon}` |
| 64 | `      {children}` |
| 65 | `    &lt;/button&gt;` |
| 66 | `  );` |
| 67 | `}` |
| 68 | `` |
| 69 | `export function ReportLoadingState() {` |
| 70 | `  return (` |
| 71 | `    &lt;Shell&gt;` |
| 72 | `      &lt;div className="animate-pulse space-y-5"&gt;` |
| 73 | `        &lt;div className="h-48 rounded-3xl bg-[#E9E7DE]" /&gt;` |
| 74 | `        &lt;div className="grid gap-3 sm:grid-cols-3"&gt;` |
| 75 | `          &lt;div className="h-24 rounded-2xl bg-white" /&gt;` |
| 76 | `          &lt;div className="h-24 rounded-2xl bg-white" /&gt;` |
| 77 | `          &lt;div className="h-24 rounded-2xl bg-white" /&gt;` |
| 78 | `        &lt;/div&gt;` |
| 79 | `        &lt;div className="h-64 rounded-2xl bg-white" /&gt;` |
| 80 | `        &lt;div className="h-40 rounded-2xl bg-white" /&gt;` |
| 81 | `      &lt;/div&gt;` |
| 82 | `    &lt;/Shell&gt;` |
| 83 | `  );` |
| 84 | `}` |
| 85 | `` |
| 86 | `export function ReportIntroState({` |
| 87 | `  interview,` |
| 88 | `  onGenerate,` |
| 89 | `  isStarting,` |
| 90 | `  error,` |
| 91 | `}: {` |
| 92 | `  interview: Interview;` |
| 93 | `  onGenerate: () =&gt; void;` |
| 94 | `  isStarting: boolean;` |
| 95 | `  error?: string \| null;` |
| 96 | `}) {` |
| 97 | `  const messages = (interview.conversation_history ?? []).filter(` |
| 98 | `    (message) =&gt;` |
| 99 | `      (message.role === 'user' \|\| message.role === 'assistant') &&` |
| 100 | `      message.content?.trim()` |
| 101 | `  );` |
| 102 | `  const candidateMessages = messages.filter(` |
| 103 | `    (message) =&gt; message.role === 'user'` |
| 104 | `  ).length;` |
| 105 | `` |
| 106 | `  return (` |
| 107 | `    &lt;Shell&gt;` |
| 108 | `      &lt;ReportCard className="overflow-hidden"&gt;` |
| 109 | `        &lt;div className="bg-[#142235] p-6 text-white sm:p-8"&gt;` |
| 110 | `          &lt;p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9FE0C4]"&gt;` |
| 111 | `            Interview Intelligence Report` |
| 112 | `          &lt;/p&gt;` |
| 113 | `          &lt;h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl"&gt;` |
| 114 | `            Turn this interview into a clear practice plan.` |
| 115 | `          &lt;/h1&gt;` |
| 116 | `          &lt;p className="mt-3 max-w-2xl text-sm leading-6 text-white/65"&gt;` |
| 117 | `            The report analyses your recorded answers, the questions you were` |
| 118 | `            asked, and any submitted code. It will not invent scores, audio` |
| 119 | `            signals, or answers that were not stored.` |
| 120 | `          &lt;/p&gt;` |
| 121 | `        &lt;/div&gt;` |
| 122 | `` |
| 123 | `        &lt;div className="p-6 sm:p-8"&gt;` |
| 124 | `          &lt;div className="grid gap-3 sm:grid-cols-3"&gt;` |
| 125 | `            &lt;div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 126 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 127 | `                Interview` |
| 128 | `              &lt;/p&gt;` |
| 129 | `              &lt;p className="mt-1 text-sm font-semibold text-[#142235]"&gt;` |
| 130 | `                {interview.title}` |
| 131 | `              &lt;/p&gt;` |
| 132 | `            &lt;/div&gt;` |
| 133 | `            &lt;div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 134 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 135 | `                Completed` |
| 136 | `              &lt;/p&gt;` |
| 137 | `              &lt;p className="mt-1 text-sm font-semibold text-[#142235]"&gt;` |
| 138 | `                {formatReportDate(interview.completed_at)}` |
| 139 | `              &lt;/p&gt;` |
| 140 | `            &lt;/div&gt;` |
| 141 | `            &lt;div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 142 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 143 | `                Stored evidence` |
| 144 | `              &lt;/p&gt;` |
| 145 | `              &lt;p className="mt-1 text-sm font-semibold text-[#142235]"&gt;` |
| 146 | `                {messages.length} messages · {candidateMessages} from you` |
| 147 | `              &lt;/p&gt;` |
| 148 | `            &lt;/div&gt;` |
| 149 | `          &lt;/div&gt;` |
| 150 | `` |
| 151 | `          &lt;div className="mt-5 rounded-xl border border-[#EAD9B5] bg-[#FBF3E2] p-4"&gt;` |
| 152 | `            &lt;div className="flex items-start gap-2.5"&gt;` |
| 153 | `              &lt;VolumeX className="mt-0.5 h-4 w-4 shrink-0 text-[#8A5A00]" /&gt;` |
| 154 | `              &lt;p className="text-xs leading-5 text-[#6B623F]"&gt;` |
| 155 | `                This interview did not store an audio recording or word-level` |
| 156 | `                timings. The report will evaluate communication from the` |
| 157 | `                transcript only and will mark speaking pace, pauses, and tone as` |
| 158 | `                not evaluated.` |
| 159 | `              &lt;/p&gt;` |
| 160 | `            &lt;/div&gt;` |
| 161 | `          &lt;/div&gt;` |
| 162 | `` |
| 163 | `          {error && (` |
| 164 | `            &lt;div className="mt-5 flex items-start gap-2 rounded-xl border border-[#EBCFCC] bg-[#FBEDEC] p-4 text-sm leading-6 text-[#9B3732]"&gt;` |
| 165 | `              &lt;AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /&gt;` |
| 166 | `              {error}` |
| 167 | `            &lt;/div&gt;` |
| 168 | `          )}` |
| 169 | `` |
| 170 | `          &lt;div className="mt-6 flex flex-wrap items-center gap-3"&gt;` |
| 171 | `            &lt;PrimaryAction` |
| 172 | `              onClick={onGenerate}` |
| 173 | `              disabled={isStarting}` |
| 174 | `              icon={` |
| 175 | `                isStarting ? (` |
| 176 | `                  &lt;Loader2 className="h-4 w-4 animate-spin" /&gt;` |
| 177 | `                ) : (` |
| 178 | `                  &lt;FileText className="h-4 w-4" /&gt;` |
| 179 | `                )` |
| 180 | `              }` |
| 181 | `            &gt;` |
| 182 | `              {isStarting ? 'Starting analysis' : 'Generate intelligence report'}` |
| 183 | `            &lt;/PrimaryAction&gt;` |
| 184 | `            &lt;span className="text-xs leading-5 text-[#7A8178]"&gt;` |
| 185 | `              Generation runs in the background. You can stay on this page.` |
| 186 | `            &lt;/span&gt;` |
| 187 | `          &lt;/div&gt;` |
| 188 | `        &lt;/div&gt;` |
| 189 | `      &lt;/ReportCard&gt;` |
| 190 | `` |
| 191 | `      &lt;div className="mt-5"&gt;` |
| 192 | `        &lt;TranscriptAppendix transcript={interview.conversation_history} /&gt;` |
| 193 | `      &lt;/div&gt;` |
| 194 | `    &lt;/Shell&gt;` |
| 195 | `  );` |
| 196 | `}` |
| 197 | `` |
| 198 | `export function ReportGeneratingState({` |
| 199 | `  interview,` |
| 200 | `}: {` |
| 201 | `  interview?: Interview;` |
| 202 | `}) {` |
| 203 | `  return (` |
| 204 | `    &lt;Shell&gt;` |
| 205 | `      &lt;ReportCard className="overflow-hidden"&gt;` |
| 206 | `        &lt;div className="bg-[#142235] p-6 text-white sm:p-8"&gt;` |
| 207 | `          &lt;p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9FE0C4]"&gt;` |
| 208 | `            Interview Intelligence Report` |
| 209 | `          &lt;/p&gt;` |
| 210 | `          &lt;h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl"&gt;` |
| 211 | `            Building the report` |
| 212 | `          &lt;/h1&gt;` |
| 213 | `          &lt;p className="mt-3 max-w-xl text-sm leading-6 text-white/65"&gt;` |
| 214 | `            The analysis is working through the stored interview evidence. This` |
| 215 | `            page will update automatically when the report is ready.` |
| 216 | `          &lt;/p&gt;` |
| 217 | `        &lt;/div&gt;` |
| 218 | `        &lt;div className="p-6 sm:p-8"&gt;` |
| 219 | `          &lt;div className="flex items-center gap-3"&gt;` |
| 220 | `            &lt;span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#EDF7F2]"&gt;` |
| 221 | `              &lt;Loader2 className="h-5 w-5 animate-spin text-[#0E6B4B]" /&gt;` |
| 222 | `            &lt;/span&gt;` |
| 223 | `            &lt;div&gt;` |
| 224 | `              &lt;p className="text-sm font-semibold text-[#142235]"&gt;` |
| 225 | `                Analysis in progress` |
| 226 | `              &lt;/p&gt;` |
| 227 | `              &lt;p className="mt-0.5 text-xs text-[#7A8178]"&gt;` |
| 228 | `                {interview?.title ?? 'This interview'}` |
| 229 | `              &lt;/p&gt;` |
| 230 | `            &lt;/div&gt;` |
| 231 | `          &lt;/div&gt;` |
| 232 | `` |
| 233 | `          &lt;div className="mt-6 grid gap-3 sm:grid-cols-3"&gt;` |
| 234 | `            {[` |
| 235 | `              {` |
| 236 | `                icon: MessageSquare,` |
| 237 | `                title: 'Reading evidence',` |
| 238 | `                text: 'Pairing questions, answers, and code submissions.',` |
| 239 | `              },` |
| 240 | `              {` |
| 241 | `                icon: FileText,` |
| 242 | `                title: 'Evaluating performance',` |
| 243 | `                text: 'Scoring only what the transcript can support.',` |
| 244 | `              },` |
| 245 | `              {` |
| 246 | `                icon: ArrowRight,` |
| 247 | `                title: 'Writing the plan',` |
| 248 | `                text: 'Turning the gaps into a short practice roadmap.',` |
| 249 | `              },` |
| 250 | `            ].map((step) =&gt; (` |
| 251 | `              &lt;div` |
| 252 | `                key={step.title}` |
| 253 | `                className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"` |
| 254 | `              &gt;` |
| 255 | `                &lt;step.icon className="h-4 w-4 text-[#15966A]" /&gt;` |
| 256 | `                &lt;p className="mt-3 text-sm font-semibold text-[#142235]"&gt;` |
| 257 | `                  {step.title}` |
| 258 | `                &lt;/p&gt;` |
| 259 | `                &lt;p className="mt-1 text-xs leading-5 text-[#6B726B]"&gt;` |
| 260 | `                  {step.text}` |
| 261 | `                &lt;/p&gt;` |
| 262 | `              &lt;/div&gt;` |
| 263 | `            ))}` |
| 264 | `          &lt;/div&gt;` |
| 265 | `        &lt;/div&gt;` |
| 266 | `      &lt;/ReportCard&gt;` |
| 267 | `    &lt;/Shell&gt;` |
| 268 | `  );` |
| 269 | `}` |
| 270 | `` |
| 271 | `export function ReportInsufficientState({` |
| 272 | `  envelope,` |
| 273 | `  interview,` |
| 274 | `  onRegenerate,` |
| 275 | `  isRegenerating,` |
| 276 | `}: {` |
| 277 | `  envelope: InterviewReportEnvelope;` |
| 278 | `  interview?: Interview;` |
| 279 | `  onRegenerate?: () =&gt; void;` |
| 280 | `  isRegenerating?: boolean;` |
| 281 | `}) {` |
| 282 | `  const details = (envelope.details ?? {}) as InsufficientDetails;` |
| 283 | `  const availability = details.availability;` |
| 284 | `  const availabilityItems = [` |
| 285 | `    {` |
| 286 | `      label: 'Transcript',` |
| 287 | `      available: availability?.transcript_available,` |
| 288 | `      unavailable: 'Not available',` |
| 289 | `    },` |
| 290 | `    {` |
| 291 | `      label: 'Audio delivery',` |
| 292 | `      available: availability?.audio_available,` |
| 293 | `      unavailable: 'Not evaluated',` |
| 294 | `    },` |
| 295 | `    {` |
| 296 | `      label: 'Code submission',` |
| 297 | `      available: availability?.code_available,` |
| 298 | `      unavailable: 'Not evaluated',` |
| 299 | `    },` |
| 300 | `    {` |
| 301 | `      label: 'Resume',` |
| 302 | `      available: availability?.resume_available,` |
| 303 | `      unavailable: 'Not available',` |
| 304 | `    },` |
| 305 | `    {` |
| 306 | `      label: 'Job description',` |
| 307 | `      available: availability?.job_description_available,` |
| 308 | `      unavailable: 'Not provided',` |
| 309 | `    },` |
| 310 | `  ];` |
| 311 | `` |
| 312 | `  return (` |
| 313 | `    &lt;Shell&gt;` |
| 314 | `      &lt;ReportCard className="overflow-hidden"&gt;` |
| 315 | `        &lt;div className="bg-[#142235] p-6 text-white sm:p-8"&gt;` |
| 316 | `          &lt;p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9FE0C4]"&gt;` |
| 317 | `            Interview Intelligence Report` |
| 318 | `          &lt;/p&gt;` |
| 319 | `          &lt;h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl"&gt;` |
| 320 | `            Not enough evidence for a reliable report` |
| 321 | `          &lt;/h1&gt;` |
| 322 | `          &lt;p className="mt-3 max-w-2xl text-sm leading-6 text-white/65"&gt;` |
| 323 | `            {envelope.message \|\|` |
| 324 | `              'There was not enough interview evidence to generate a report.'}` |
| 325 | `          &lt;/p&gt;` |
| 326 | `        &lt;/div&gt;` |
| 327 | `` |
| 328 | `        &lt;div className="p-6 sm:p-8"&gt;` |
| 329 | `          &lt;div className="grid gap-3 sm:grid-cols-3"&gt;` |
| 330 | `            &lt;div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 331 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 332 | `                Questions recorded` |
| 333 | `              &lt;/p&gt;` |
| 334 | `              &lt;p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235]"&gt;` |
| 335 | `                {details.question_count ?? '—'}` |
| 336 | `              &lt;/p&gt;` |
| 337 | `            &lt;/div&gt;` |
| 338 | `            &lt;div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 339 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 340 | `                Answers recorded` |
| 341 | `              &lt;/p&gt;` |
| 342 | `              &lt;p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235]"&gt;` |
| 343 | `                {details.answered_question_count ?? '—'}` |
| 344 | `              &lt;/p&gt;` |
| 345 | `            &lt;/div&gt;` |
| 346 | `            &lt;div className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 347 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 348 | `                Substantive answers` |
| 349 | `              &lt;/p&gt;` |
| 350 | `              &lt;p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235]"&gt;` |
| 351 | `                {details.substantive_answer_count ?? '—'}` |
| 352 | `              &lt;/p&gt;` |
| 353 | `            &lt;/div&gt;` |
| 354 | `          &lt;/div&gt;` |
| 355 | `` |
| 356 | `          &lt;div className="mt-5 flex flex-wrap gap-2"&gt;` |
| 357 | `            {availabilityItems.map((item) =&gt; (` |
| 358 | `              &lt;Pill` |
| 359 | `                key={item.label}` |
| 360 | `                tone={item.available ? 'emerald' : 'slate'}` |
| 361 | `              &gt;` |
| 362 | `                {item.available` |
| 363 | `                  ? item.label` |
| 364 | `                  : `${item.label}: ${item.unavailable}`}` |
| 365 | `              &lt;/Pill&gt;` |
| 366 | `            ))}` |
| 367 | `          &lt;/div&gt;` |
| 368 | `` |
| 369 | `          {details.notes && details.notes.length &gt; 0 && (` |
| 370 | `            &lt;div className="mt-5 rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-4"&gt;` |
| 371 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 372 | `                Why the report is limited` |
| 373 | `              &lt;/p&gt;` |
| 374 | `              &lt;ul className="mt-2 space-y-1.5"&gt;` |
| 375 | `                {details.notes.map((note, index) =&gt; (` |
| 376 | `                  &lt;li` |
| 377 | `                    key={`${note}-${index}`}` |
| 378 | `                    className="flex items-start gap-2 text-xs leading-5 text-[#5D665F]"` |
| 379 | `                  &gt;` |
| 380 | `                    &lt;span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B7791F]" /&gt;` |
| 381 | `                    {note}` |
| 382 | `                  &lt;/li&gt;` |
| 383 | `                ))}` |
| 384 | `              &lt;/ul&gt;` |
| 385 | `            &lt;/div&gt;` |
| 386 | `          )}` |
| 387 | `` |
| 388 | `          &lt;div className="mt-5 rounded-xl border border-[#D9DDD6] bg-[#F3F4F0] p-4"&gt;` |
| 389 | `            &lt;p className="text-xs leading-6 text-[#5D665F]"&gt;` |
| 390 | `              The report was not generated rather than inventing strengths,` |
| 391 | `              weaknesses, or scores. Complete a fuller interview with substantive` |
| 392 | `              answers to receive a scored report.` |
| 393 | `            &lt;/p&gt;` |
| 394 | `          &lt;/div&gt;` |
| 395 | `` |
| 396 | `          &lt;div className="mt-6 flex flex-wrap items-center gap-3"&gt;` |
| 397 | `            {onRegenerate && (` |
| 398 | `              &lt;button` |
| 399 | `                type="button"` |
| 400 | `                onClick={onRegenerate}` |
| 401 | `                disabled={isRegenerating}` |
| 402 | `                className="inline-flex items-center gap-2 rounded-full border border-[#C9C7BD] bg-white px-4 py-2 text-sm font-semibold text-[#273D55] transition hover:bg-[#FBFAF6] disabled:cursor-not-allowed disabled:opacity-50"` |
| 403 | `              &gt;` |
| 404 | `                &lt;RefreshCw` |
| 405 | `                  className={cn(` |
| 406 | `                    'h-4 w-4',` |
| 407 | `                    isRegenerating && 'animate-spin'` |
| 408 | `                  )}` |
| 409 | `                /&gt;` |
| 410 | `                {isRegenerating` |
| 411 | `                  ? 'Rebuilding'` |
| 412 | `                  : 'Rebuild from stored evidence'}` |
| 413 | `              &lt;/button&gt;` |
| 414 | `            )}` |
| 415 | `            &lt;Link` |
| 416 | `              href="/dashboard/interviews"` |
| 417 | `              className="inline-flex items-center gap-2 rounded-full bg-[#142235] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1D3046]"` |
| 418 | `            &gt;` |
| 419 | `              Take another interview` |
| 420 | `              &lt;ArrowRight className="h-4 w-4" /&gt;` |
| 421 | `            &lt;/Link&gt;` |
| 422 | `          &lt;/div&gt;` |
| 423 | `        &lt;/div&gt;` |
| 424 | `      &lt;/ReportCard&gt;` |
| 425 | `` |
| 426 | `      {interview && (` |
| 427 | `        &lt;div className="mt-5"&gt;` |
| 428 | `          &lt;TranscriptAppendix transcript={interview.conversation_history} /&gt;` |
| 429 | `        &lt;/div&gt;` |
| 430 | `      )}` |
| 431 | `    &lt;/Shell&gt;` |
| 432 | `  );` |
| 433 | `}` |
| 434 | `` |
| 435 | `export function ReportFailedState({` |
| 436 | `  envelope,` |
| 437 | `  onRetry,` |
| 438 | `  isRetrying,` |
| 439 | `}: {` |
| 440 | `  envelope: InterviewReportEnvelope;` |
| 441 | `  onRetry: () =&gt; void;` |
| 442 | `  isRetrying: boolean;` |
| 443 | `}) {` |
| 444 | `  return (` |
| 445 | `    &lt;Shell&gt;` |
| 446 | `      &lt;ReportCard className="p-6 sm:p-8"&gt;` |
| 447 | `        &lt;div className="flex items-start gap-3"&gt;` |
| 448 | `          &lt;span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEDEC] text-[#9B3732]"&gt;` |
| 449 | `            &lt;AlertCircle className="h-5 w-5" /&gt;` |
| 450 | `          &lt;/span&gt;` |
| 451 | `          &lt;div&gt;` |
| 452 | `            &lt;h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#142235]"&gt;` |
| 453 | `              The report could not be generated` |
| 454 | `            &lt;/h1&gt;` |
| 455 | `            &lt;p className="mt-2 max-w-2xl text-sm leading-6 text-[#5D665F]"&gt;` |
| 456 | `              {envelope.error \|\|` |
| 457 | `                'Report generation failed while analysing the interview. Your interview data is safe.'}` |
| 458 | `            &lt;/p&gt;` |
| 459 | `          &lt;/div&gt;` |
| 460 | `        &lt;/div&gt;` |
| 461 | `        &lt;div className="mt-6"&gt;` |
| 462 | `          &lt;PrimaryAction` |
| 463 | `            onClick={onRetry}` |
| 464 | `            disabled={isRetrying}` |
| 465 | `            icon={` |
| 466 | `              isRetrying ? (` |
| 467 | `                &lt;Loader2 className="h-4 w-4 animate-spin" /&gt;` |
| 468 | `              ) : (` |
| 469 | `                &lt;RefreshCw className="h-4 w-4" /&gt;` |
| 470 | `              )` |
| 471 | `            }` |
| 472 | `          &gt;` |
| 473 | `            {isRetrying ? 'Retrying' : 'Try again'}` |
| 474 | `          &lt;/PrimaryAction&gt;` |
| 475 | `        &lt;/div&gt;` |
| 476 | `      &lt;/ReportCard&gt;` |
| 477 | `    &lt;/Shell&gt;` |
| 478 | `  );` |
| 479 | `}` |
| 480 | `` |
| 481 | `export function ReportFetchErrorState({` |
| 482 | `  error,` |
| 483 | `  onRetry,` |
| 484 | `}: {` |
| 485 | `  error: Error;` |
| 486 | `  onRetry: () =&gt; void;` |
| 487 | `}) {` |
| 488 | `  return (` |
| 489 | `    &lt;Shell&gt;` |
| 490 | `      &lt;ReportCard className="p-6 sm:p-8"&gt;` |
| 491 | `        &lt;div className="flex items-start gap-3"&gt;` |
| 492 | `          &lt;span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEDEC] text-[#9B3732]"&gt;` |
| 493 | `            &lt;AlertCircle className="h-5 w-5" /&gt;` |
| 494 | `          &lt;/span&gt;` |
| 495 | `          &lt;div&gt;` |
| 496 | `            &lt;h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#142235]"&gt;` |
| 497 | `              Could not load the report` |
| 498 | `            &lt;/h1&gt;` |
| 499 | `            &lt;p className="mt-2 max-w-2xl text-sm leading-6 text-[#5D665F]"&gt;` |
| 500 | `              {error.message \|\|` |
| 501 | `                'A network error occurred while loading the report.'}` |
| 502 | `            &lt;/p&gt;` |
| 503 | `          &lt;/div&gt;` |
| 504 | `        &lt;/div&gt;` |
| 505 | `        &lt;div className="mt-6"&gt;` |
| 506 | `          &lt;PrimaryAction` |
| 507 | `            onClick={onRetry}` |
| 508 | `            icon={&lt;RefreshCw className="h-4 w-4" /&gt;}` |
| 509 | `          &gt;` |
| 510 | `            Reload` |
| 511 | `          &lt;/PrimaryAction&gt;` |
| 512 | `        &lt;/div&gt;` |
| 513 | `      &lt;/ReportCard&gt;` |
| 514 | `    &lt;/Shell&gt;` |
| 515 | `  );` |
| 516 | `}` |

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
