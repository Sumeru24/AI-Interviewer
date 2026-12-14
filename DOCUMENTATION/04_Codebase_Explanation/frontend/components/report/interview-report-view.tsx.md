# File: `frontend/components/report/interview-report-view.tsx`

## 1. File Path

- Repository path: `frontend/components/report/interview-report-view.tsx`
- Source file line count: 1436

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import type { ReactNode } from 'react';` |
| 2 | `import { cn } from '@/lib/utils';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 82 | Function/export | `humanize` |
| 88 | Function/export | `questionRefs` |
| 93 | Function/export | `hasItems` |
| 97 | Function/export | `MetaItem` |
| 108 | Function/export | `AvailabilityPanel` |
| 198 | Function/export | `CompetencyCard` |
| 280 | Function/export | `QuestionAnalysisCard` |
| 438 | Function/export | `MistakeCard` |
| 480 | Function/export | `AudioPanel` |
| 527 | Function/export | `CodeSubmissionCard` |
| 612 | Function/export | `TranscriptAppendix` |
| 666 | Function/export | `InterviewIntelligenceReportView` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import type { ReactNode } from 'react';` |
| 4 | `import {` |
| 5 | `  AlertTriangle,` |
| 6 | `  BookOpen,` |
| 7 | `  CheckCircle2,` |
| 8 | `  ChevronDown,` |
| 9 | `  Clock3,` |
| 10 | `  Code2,` |
| 11 | `  FileText,` |
| 12 | `  Printer,` |
| 13 | `  RefreshCw,` |
| 14 | `  ShieldCheck,` |
| 15 | `  Target,` |
| 16 | `  VolumeX,` |
| 17 | `} from 'lucide-react';` |
| 18 | `import { cn } from '@/lib/utils';` |
| 19 | `import type {` |
| 20 | `  AnswerAnalysis,` |
| 21 | `  CommunicationAnalysis,` |
| 22 | `  CompetencyEvaluation,` |
| 23 | `  ConversationMessage,` |
| 24 | `  EvidenceCitation,` |
| 25 | `  InterviewIntelligenceReport,` |
| 26 | `  MetricResult,` |
| 27 | `  MistakeItem,` |
| 28 | `} from '@/lib/api/interviews';` |
| 29 | `import {` |
| 30 | `  BulletList,` |
| 31 | `  EmptyState,` |
| 32 | `  EvidenceList,` |
| 33 | `  FieldBlock,` |
| 34 | `  MetricCard,` |
| 35 | `  Pill,` |
| 36 | `  ReportCard,` |
| 37 | `  ReportSection,` |
| 38 | `  ScoreMark,` |
| 39 | `  formatReportDate,` |
| 40 | `  formatReportDateTime,` |
| 41 | `  pillToneForBand,` |
| 42 | `  pillToneForStatus,` |
| 43 | `} from './report-primitives';` |
| 44 | `` |
| 45 | `const SECTION_LINKS = [` |
| 46 | `  { id: 'executive-summary', letter: 'A', label: 'Executive summary' },` |
| 47 | `  { id: 'competencies', letter: 'B', label: 'Competency evaluation' },` |
| 48 | `  { id: 'questions', letter: 'C', label: 'Question analysis' },` |
| 49 | `  { id: 'mistakes', letter: 'D', label: 'Mistake intelligence' },` |
| 50 | `  { id: 'communication', letter: 'E', label: 'Communication' },` |
| 51 | `  { id: 'problem-solving', letter: 'F', label: 'Problem-solving & code' },` |
| 52 | `  { id: 'answer-comparison', letter: 'G', label: 'Ideal answer comparison' },` |
| 53 | `  { id: 'roadmap', letter: 'H', label: 'Learning roadmap' },` |
| 54 | `  { id: 'verdict', letter: 'I', label: 'Interviewer verdict' },` |
| 55 | `];` |
| 56 | `` |
| 57 | `const QUESTION_TYPE_LABELS: Record&lt;string, string&gt; = {` |
| 58 | `  technical: 'Technical',` |
| 59 | `  behavioral: 'Behavioral',` |
| 60 | `  situational: 'Situational',` |
| 61 | `  coding: 'Coding',` |
| 62 | `  experience: 'Experience',` |
| 63 | `  other: 'General',` |
| 64 | `};` |
| 65 | `` |
| 66 | `const ANSWER_STATUS_LABELS: Record&lt;string, string&gt; = {` |
| 67 | `  correct: 'Correct',` |
| 68 | `  partially_correct: 'Partially correct',` |
| 69 | `  incorrect: 'Incorrect',` |
| 70 | `  open_ended: 'Open-ended',` |
| 71 | `  no_answer: 'No answer',` |
| 72 | `  not_evaluated: 'Not evaluated',` |
| 73 | `};` |
| 74 | `` |
| 75 | `const SEVERITY_TONE: Record&lt;string, 'red' \| 'amber' \| 'slate'&gt; = {` |
| 76 | `  critical: 'red',` |
| 77 | `  major: 'red',` |
| 78 | `  moderate: 'amber',` |
| 79 | `  minor: 'slate',` |
| 80 | `};` |
| 81 | `` |
| 82 | `function humanize(value: string): string {` |
| 83 | `  return value` |
| 84 | `    .replaceAll('_', ' ')` |
| 85 | `    .replace(/\b\w/g, (letter) =&gt; letter.toUpperCase());` |
| 86 | `}` |
| 87 | `` |
| 88 | `function questionRefs(numbers: number[]): string {` |
| 89 | `  if (!numbers.length) return 'No question reference';` |
| 90 | `  return numbers.map((number) =&gt; `Q${number}`).join(', ');` |
| 91 | `}` |
| 92 | `` |
| 93 | `function hasItems(items: string[] \| undefined \| null): boolean {` |
| 94 | `  return Boolean(items && items.length);` |
| 95 | `}` |
| 96 | `` |
| 97 | `function MetaItem({ label, value }: { label: string; value: ReactNode }) {` |
| 98 | `  return (` |
| 99 | `    &lt;div&gt;` |
| 100 | `      &lt;dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45"&gt;` |
| 101 | `        {label}` |
| 102 | `      &lt;/dt&gt;` |
| 103 | `      &lt;dd className="mt-1 text-sm font-medium text-white/90"&gt;{value}&lt;/dd&gt;` |
| 104 | `    &lt;/div&gt;` |
| 105 | `  );` |
| 106 | `}` |
| 107 | `` |
| 108 | `function AvailabilityPanel({` |
| 109 | `  report,` |
| 110 | `}: {` |
| 111 | `  report: InterviewIntelligenceReport;` |
| 112 | `}) {` |
| 113 | `  const availability = report.data_availability;` |
| 114 | `  const items = [` |
| 115 | `    {` |
| 116 | `      label: 'Transcript',` |
| 117 | `      available: availability.transcript_available,` |
| 118 | `      unavailableLabel: 'Not available',` |
| 119 | `    },` |
| 120 | `    {` |
| 121 | `      label: 'Audio delivery',` |
| 122 | `      available: availability.audio_available,` |
| 123 | `      unavailableLabel: 'Not evaluated',` |
| 124 | `    },` |
| 125 | `    {` |
| 126 | `      label: 'Code submission',` |
| 127 | `      available: availability.code_available,` |
| 128 | `      unavailableLabel: 'Not evaluated',` |
| 129 | `    },` |
| 130 | `    {` |
| 131 | `      label: 'Resume',` |
| 132 | `      available: availability.resume_available,` |
| 133 | `      unavailableLabel: 'Not available',` |
| 134 | `    },` |
| 135 | `    {` |
| 136 | `      label: 'Job description',` |
| 137 | `      available: availability.job_description_available,` |
| 138 | `      unavailableLabel: 'Not provided',` |
| 139 | `    },` |
| 140 | `    {` |
| 141 | `      label: 'Reference answers',` |
| 142 | `      available: availability.reference_answers_available,` |
| 143 | `      unavailableLabel: 'Not stored',` |
| 144 | `    },` |
| 145 | `    {` |
| 146 | `      label: 'Per-question metadata',` |
| 147 | `      available: availability.question_metadata_available,` |
| 148 | `      unavailableLabel: 'Reconstructed',` |
| 149 | `    },` |
| 150 | `  ];` |
| 151 | `` |
| 152 | `  return (` |
| 153 | `    &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 154 | `      &lt;div className="flex flex-wrap items-start justify-between gap-3"&gt;` |
| 155 | `        &lt;div&gt;` |
| 156 | `          &lt;h3 className="text-base font-semibold text-[#142235]"&gt;` |
| 157 | `            Evidence coverage` |
| 158 | `          &lt;/h3&gt;` |
| 159 | `          &lt;p className="mt-1 max-w-2xl text-sm leading-6 text-[#5D665F]"&gt;` |
| 160 | `            Every finding in this report is limited to the evidence stored for` |
| 161 | `            this interview. Nothing is inferred from audio that was not` |
| 162 | `            recorded.` |
| 163 | `          &lt;/p&gt;` |
| 164 | `        &lt;/div&gt;` |
| 165 | `        &lt;Pill tone="navy"&gt;Evidence first&lt;/Pill&gt;` |
| 166 | `      &lt;/div&gt;` |
| 167 | `` |
| 168 | `      &lt;div className="mt-4 flex flex-wrap gap-2"&gt;` |
| 169 | `        {items.map((item) =&gt; (` |
| 170 | `          &lt;Pill` |
| 171 | `            key={item.label}` |
| 172 | `            tone={item.available ? 'emerald' : 'slate'}` |
| 173 | `          &gt;` |
| 174 | `            {item.available` |
| 175 | `              ? item.label` |
| 176 | `              : `${item.label}: ${item.unavailableLabel}`}` |
| 177 | `          &lt;/Pill&gt;` |
| 178 | `        ))}` |
| 179 | `      &lt;/div&gt;` |
| 180 | `` |
| 181 | `      {availability.notes.length &gt; 0 && (` |
| 182 | `        &lt;ul className="mt-4 space-y-1.5 border-t border-[#ECEAE2] pt-4"&gt;` |
| 183 | `          {availability.notes.map((note, index) =&gt; (` |
| 184 | `            &lt;li` |
| 185 | `              key={`${note}-${index}`}` |
| 186 | `              className="flex items-start gap-2 text-xs leading-5 text-[#6B726B]"` |
| 187 | `            &gt;` |
| 188 | `              &lt;span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B7791F]" /&gt;` |
| 189 | `              &lt;span&gt;{note}&lt;/span&gt;` |
| 190 | `            &lt;/li&gt;` |
| 191 | `          ))}` |
| 192 | `        &lt;/ul&gt;` |
| 193 | `      )}` |
| 194 | `    &lt;/ReportCard&gt;` |
| 195 | `  );` |
| 196 | `}` |
| 197 | `` |
| 198 | `function CompetencyCard({` |
| 199 | `  competency,` |
| 200 | `}: {` |
| 201 | `  competency: CompetencyEvaluation;` |
| 202 | `}) {` |
| 203 | `  return (` |
| 204 | `    &lt;ReportCard className="flex h-full flex-col p-5 sm:p-6"&gt;` |
| 205 | `      &lt;div className="flex flex-wrap items-start justify-between gap-3"&gt;` |
| 206 | `        &lt;div&gt;` |
| 207 | `          &lt;h3 className="text-lg font-semibold tracking-[-0.02em] text-[#142235]"&gt;` |
| 208 | `            {competency.label}` |
| 209 | `          &lt;/h3&gt;` |
| 210 | `          &lt;p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#7A8178]"&gt;` |
| 211 | `            {competency.key.replaceAll('_', ' ')}` |
| 212 | `          &lt;/p&gt;` |
| 213 | `        &lt;/div&gt;` |
| 214 | `        &lt;ScoreMark score={competency.score} size="sm" /&gt;` |
| 215 | `      &lt;/div&gt;` |
| 216 | `` |
| 217 | `      &lt;p className="mt-4 text-sm leading-6 text-[#3F4A43]"&gt;` |
| 218 | `        {competency.summary}` |
| 219 | `      &lt;/p&gt;` |
| 220 | `` |
| 221 | `      {(hasItems(competency.what_went_well) \|\|` |
| 222 | `        hasItems(competency.what_was_missing)) && (` |
| 223 | `        &lt;div className="mt-5 grid gap-4 sm:grid-cols-2"&gt;` |
| 224 | `          &lt;div&gt;` |
| 225 | `            &lt;h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0E6B4B]"&gt;` |
| 226 | `              What went well` |
| 227 | `            &lt;/h4&gt;` |
| 228 | `            &lt;BulletList` |
| 229 | `              items={competency.what_went_well}` |
| 230 | `              tone="positive"` |
| 231 | `              emptyLabel="No positive evidence was recorded."` |
| 232 | `              className="mt-2"` |
| 233 | `            /&gt;` |
| 234 | `          &lt;/div&gt;` |
| 235 | `          &lt;div&gt;` |
| 236 | `            &lt;h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5A00]"&gt;` |
| 237 | `              What was missing` |
| 238 | `            &lt;/h4&gt;` |
| 239 | `            &lt;BulletList` |
| 240 | `              items={competency.what_was_missing}` |
| 241 | `              tone="missing"` |
| 242 | `              emptyLabel="No specific gap was recorded."` |
| 243 | `              className="mt-2"` |
| 244 | `            /&gt;` |
| 245 | `          &lt;/div&gt;` |
| 246 | `        &lt;/div&gt;` |
| 247 | `      )}` |
| 248 | `` |
| 249 | `      &lt;details className="group mt-5 border-t border-[#ECEAE2] pt-4"&gt;` |
| 250 | `        &lt;summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#273D55] [&::-webkit-details-marker]:hidden"&gt;` |
| 251 | `          Why it matters and what to practise` |
| 252 | `          &lt;ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" /&gt;` |
| 253 | `        &lt;/summary&gt;` |
| 254 | `        &lt;div className="mt-4 space-y-4"&gt;` |
| 255 | `          &lt;FieldBlock label="Why interviewers care"&gt;` |
| 256 | `            {competency.why_it_matters}` |
| 257 | `          &lt;/FieldBlock&gt;` |
| 258 | `          &lt;FieldBlock label="Score reasoning"&gt;` |
| 259 | `            {competency.score.justification}` |
| 260 | `          &lt;/FieldBlock&gt;` |
| 261 | `          &lt;FieldBlock label="Practice advice"&gt;` |
| 262 | `            &lt;BulletList` |
| 263 | `              items={competency.improvement_advice}` |
| 264 | `              tone="neutral"` |
| 265 | `              emptyLabel="No specific practice advice was recorded."` |
| 266 | `            /&gt;` |
| 267 | `          &lt;/FieldBlock&gt;` |
| 268 | `          &lt;FieldBlock label="Supporting evidence"&gt;` |
| 269 | `            &lt;EvidenceList` |
| 270 | `              evidence={competency.evidence}` |
| 271 | `              emptyLabel="No direct quote was stored for this competency."` |
| 272 | `            /&gt;` |
| 273 | `          &lt;/FieldBlock&gt;` |
| 274 | `        &lt;/div&gt;` |
| 275 | `      &lt;/details&gt;` |
| 276 | `    &lt;/ReportCard&gt;` |
| 277 | `  );` |
| 278 | `}` |
| 279 | `` |
| 280 | `function QuestionAnalysisCard({` |
| 281 | `  analysis,` |
| 282 | `  defaultOpen,` |
| 283 | `}: {` |
| 284 | `  analysis: AnswerAnalysis;` |
| 285 | `  defaultOpen: boolean;` |
| 286 | `}) {` |
| 287 | `  const scoreTone =` |
| 288 | `    analysis.score.value === null` |
| 289 | `      ? 'text-[#7A8178]'` |
| 290 | `      : analysis.score.value &gt;= 75` |
| 291 | `        ? 'text-[#0E6B4B]'` |
| 292 | `        : analysis.score.value &gt;= 45` |
| 293 | `          ? 'text-[#8A5A00]'` |
| 294 | `          : 'text-[#9B3732]';` |
| 295 | `` |
| 296 | `  return (` |
| 297 | `    &lt;details` |
| 298 | `      open={defaultOpen ? true : undefined}` |
| 299 | `      className="report-card group rounded-2xl border border-[#DEDCD3] bg-white"` |
| 300 | `    &gt;` |
| 301 | `      &lt;summary className="cursor-pointer list-none p-5 [&::-webkit-details-marker]:hidden"&gt;` |
| 302 | `        &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 303 | `          &lt;span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142235] font-mono text-xs font-semibold text-white"&gt;` |
| 304 | `            {String(analysis.question_number).padStart(2, '0')}` |
| 305 | `          &lt;/span&gt;` |
| 306 | `          &lt;Pill tone="navy"&gt;` |
| 307 | `            {QUESTION_TYPE_LABELS[analysis.question_type] ??` |
| 308 | `              humanize(analysis.question_type)}` |
| 309 | `          &lt;/Pill&gt;` |
| 310 | `          &lt;Pill tone={pillToneForStatus(analysis.answer_status)}&gt;` |
| 311 | `            {ANSWER_STATUS_LABELS[analysis.answer_status] ??` |
| 312 | `              humanize(analysis.answer_status)}` |
| 313 | `          &lt;/Pill&gt;` |
| 314 | `          {analysis.analysis_status !== 'complete' && (` |
| 315 | `            &lt;Pill tone="amber"&gt;{humanize(analysis.analysis_status)}&lt;/Pill&gt;` |
| 316 | `          )}` |
| 317 | `          &lt;span` |
| 318 | `            className={cn(` |
| 319 | `              'ml-auto text-sm font-semibold tabular-nums',` |
| 320 | `              scoreTone` |
| 321 | `            )}` |
| 322 | `          &gt;` |
| 323 | `            {analysis.score.value !== null` |
| 324 | `              ? `${analysis.score.value}/100`` |
| 325 | `              : 'Not scored'}` |
| 326 | `          &lt;/span&gt;` |
| 327 | `          &lt;ChevronDown className="h-4 w-4 shrink-0 text-[#7A8178] transition-transform group-open:rotate-180" /&gt;` |
| 328 | `        &lt;/div&gt;` |
| 329 | `        &lt;p className="mt-3 text-base font-semibold leading-7 text-[#142235]"&gt;` |
| 330 | `          {analysis.question}` |
| 331 | `        &lt;/p&gt;` |
| 332 | `      &lt;/summary&gt;` |
| 333 | `` |
| 334 | `      &lt;div className="space-y-5 border-t border-[#ECEAE2] p-5"&gt;` |
| 335 | `        &lt;div className="grid gap-5 md:grid-cols-2"&gt;` |
| 336 | `          &lt;FieldBlock label="Your recorded answer"&gt;` |
| 337 | `            &lt;div className="whitespace-pre-wrap rounded-xl bg-[#F8F8F5] px-3 py-2.5"&gt;` |
| 338 | `              {analysis.candidate_answer \|\| 'No answer was recorded.'}` |
| 339 | `            &lt;/div&gt;` |
| 340 | `          &lt;/FieldBlock&gt;` |
| 341 | `          &lt;FieldBlock label="Interviewer expectation"&gt;` |
| 342 | `            {analysis.interviewer_expectation}` |
| 343 | `          &lt;/FieldBlock&gt;` |
| 344 | `        &lt;/div&gt;` |
| 345 | `` |
| 346 | `        &lt;FieldBlock label="Assessment"&gt;` |
| 347 | `          {analysis.correctness_explanation \|\|` |
| 348 | `            'No assessment was recorded for this answer.'}` |
| 349 | `        &lt;/FieldBlock&gt;` |
| 350 | `` |
| 351 | `        &lt;div className="grid gap-4 md:grid-cols-3"&gt;` |
| 352 | `          &lt;div&gt;` |
| 353 | `            &lt;h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0E6B4B]"&gt;` |
| 354 | `              Correct` |
| 355 | `            &lt;/h4&gt;` |
| 356 | `            &lt;BulletList` |
| 357 | `              items={analysis.what_was_correct}` |
| 358 | `              tone="positive"` |
| 359 | `              emptyLabel="No correct points were recorded."` |
| 360 | `              className="mt-2"` |
| 361 | `            /&gt;` |
| 362 | `          &lt;/div&gt;` |
| 363 | `          &lt;div&gt;` |
| 364 | `            &lt;h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9B3732]"&gt;` |
| 365 | `              Incorrect` |
| 366 | `            &lt;/h4&gt;` |
| 367 | `            &lt;BulletList` |
| 368 | `              items={analysis.what_was_incorrect}` |
| 369 | `              tone="negative"` |
| 370 | `              emptyLabel="No incorrect points were recorded."` |
| 371 | `              className="mt-2"` |
| 372 | `            /&gt;` |
| 373 | `          &lt;/div&gt;` |
| 374 | `          &lt;div&gt;` |
| 375 | `            &lt;h4 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5A00]"&gt;` |
| 376 | `              Missing` |
| 377 | `            &lt;/h4&gt;` |
| 378 | `            &lt;BulletList` |
| 379 | `              items={analysis.what_was_missing}` |
| 380 | `              tone="missing"` |
| 381 | `              emptyLabel="No missing points were recorded."` |
| 382 | `              className="mt-2"` |
| 383 | `            /&gt;` |
| 384 | `          &lt;/div&gt;` |
| 385 | `        &lt;/div&gt;` |
| 386 | `` |
| 387 | `        {(analysis.ideal_answer \|\| analysis.improved_answer) && (` |
| 388 | `          &lt;div className="grid gap-4 md:grid-cols-2"&gt;` |
| 389 | `            {analysis.ideal_answer && (` |
| 390 | `              &lt;FieldBlock label="Excellent interview-level answer"&gt;` |
| 391 | `                &lt;div className="whitespace-pre-wrap rounded-xl border border-[#B9DCCB] bg-[#F4FAF7] px-3 py-2.5"&gt;` |
| 392 | `                  {analysis.ideal_answer}` |
| 393 | `                &lt;/div&gt;` |
| 394 | `              &lt;/FieldBlock&gt;` |
| 395 | `            )}` |
| 396 | `            {analysis.improved_answer && (` |
| 397 | `              &lt;FieldBlock label="How to improve your answer"&gt;` |
| 398 | `                &lt;div className="whitespace-pre-wrap rounded-xl border border-[#EAD9B5] bg-[#FDF9EF] px-3 py-2.5"&gt;` |
| 399 | `                  {analysis.improved_answer}` |
| 400 | `                &lt;/div&gt;` |
| 401 | `              &lt;/FieldBlock&gt;` |
| 402 | `            )}` |
| 403 | `          &lt;/div&gt;` |
| 404 | `        )}` |
| 405 | `` |
| 406 | `        {(hasItems(analysis.follow_up_questions) \|\|` |
| 407 | `          hasItems(analysis.learning_recommendations)) && (` |
| 408 | `          &lt;div className="grid gap-4 md:grid-cols-2"&gt;` |
| 409 | `            {hasItems(analysis.follow_up_questions) && (` |
| 410 | `              &lt;FieldBlock label="Likely follow-up questions"&gt;` |
| 411 | `                &lt;BulletList items={analysis.follow_up_questions} /&gt;` |
| 412 | `              &lt;/FieldBlock&gt;` |
| 413 | `            )}` |
| 414 | `            {hasItems(analysis.learning_recommendations) && (` |
| 415 | `              &lt;FieldBlock label="What to study next"&gt;` |
| 416 | `                &lt;BulletList items={analysis.learning_recommendations} /&gt;` |
| 417 | `              &lt;/FieldBlock&gt;` |
| 418 | `            )}` |
| 419 | `          &lt;/div&gt;` |
| 420 | `        )}` |
| 421 | `` |
| 422 | `        &lt;div className="grid gap-4 md:grid-cols-2"&gt;` |
| 423 | `          &lt;FieldBlock label="Score reasoning"&gt;` |
| 424 | `            {analysis.score.justification}` |
| 425 | `          &lt;/FieldBlock&gt;` |
| 426 | `          &lt;FieldBlock label="Answer evidence"&gt;` |
| 427 | `            &lt;EvidenceList` |
| 428 | `              evidence={analysis.score.evidence}` |
| 429 | `              emptyLabel="No direct answer quote was stored."` |
| 430 | `            /&gt;` |
| 431 | `          &lt;/FieldBlock&gt;` |
| 432 | `        &lt;/div&gt;` |
| 433 | `      &lt;/div&gt;` |
| 434 | `    &lt;/details&gt;` |
| 435 | `  );` |
| 436 | `}` |
| 437 | `` |
| 438 | `function MistakeCard({ mistake }: { mistake: MistakeItem }) {` |
| 439 | `  return (` |
| 440 | `    &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 441 | `      &lt;div className="flex flex-wrap items-start justify-between gap-3"&gt;` |
| 442 | `        &lt;div&gt;` |
| 443 | `          &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 444 | `            &lt;Pill tone={SEVERITY_TONE[mistake.severity] ?? 'slate'}&gt;` |
| 445 | `              {mistake.severity}` |
| 446 | `            &lt;/Pill&gt;` |
| 447 | `            &lt;Pill tone="navy"&gt;{humanize(mistake.category)}&lt;/Pill&gt;` |
| 448 | `            {mistake.recurrence === 'repeated' && (` |
| 449 | `              &lt;Pill tone="red"&gt;Repeated across questions&lt;/Pill&gt;` |
| 450 | `            )}` |
| 451 | `          &lt;/div&gt;` |
| 452 | `          &lt;h3 className="mt-3 text-lg font-semibold tracking-[-0.02em] text-[#142235]"&gt;` |
| 453 | `            {mistake.title}` |
| 454 | `          &lt;/h3&gt;` |
| 455 | `          &lt;p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#7A8178]"&gt;` |
| 456 | `            {questionRefs(mistake.question_numbers)}` |
| 457 | `          &lt;/p&gt;` |
| 458 | `        &lt;/div&gt;` |
| 459 | `      &lt;/div&gt;` |
| 460 | `` |
| 461 | `      &lt;p className="mt-4 text-sm leading-6 text-[#3F4A43]"&gt;` |
| 462 | `        {mistake.explanation}` |
| 463 | `      &lt;/p&gt;` |
| 464 | `` |
| 465 | `      &lt;div className="mt-5 grid gap-4 md:grid-cols-3"&gt;` |
| 466 | `        &lt;FieldBlock label="Root cause"&gt;{mistake.root_cause}&lt;/FieldBlock&gt;` |
| 467 | `        &lt;FieldBlock label="Correction"&gt;{mistake.correction}&lt;/FieldBlock&gt;` |
| 468 | `        &lt;FieldBlock label="Prevention"&gt;{mistake.prevention}&lt;/FieldBlock&gt;` |
| 469 | `      &lt;/div&gt;` |
| 470 | `` |
| 471 | `      {mistake.evidence.length &gt; 0 && (` |
| 472 | `        &lt;div className="mt-5 border-t border-[#ECEAE2] pt-4"&gt;` |
| 473 | `          &lt;EvidenceList evidence={mistake.evidence} maxItems={3} /&gt;` |
| 474 | `        &lt;/div&gt;` |
| 475 | `      )}` |
| 476 | `    &lt;/ReportCard&gt;` |
| 477 | `  );` |
| 478 | `}` |
| 479 | `` |
| 480 | `function AudioPanel({ communication }: { communication: CommunicationAnalysis }) {` |
| 481 | `  const audio = communication.audio;` |
| 482 | `  const metricRows: Array&lt;[string, MetricResult]&gt; = [` |
| 483 | `    ['Speaking speed', audio.speaking_speed],` |
| 484 | `    ['Long pauses', audio.long_pauses],` |
| 485 | `  ];` |
| 486 | `` |
| 487 | `  return (` |
| 488 | `    &lt;ReportCard className="border-[#E4E0D2] bg-[#FAF7ED] p-5 sm:p-6"&gt;` |
| 489 | `      &lt;div className="flex flex-wrap items-start justify-between gap-3"&gt;` |
| 490 | `        &lt;div className="flex items-start gap-3"&gt;` |
| 491 | `          &lt;span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E4E0D2] bg-white text-[#8A5A00]"&gt;` |
| 492 | `            &lt;VolumeX className="h-4 w-4" /&gt;` |
| 493 | `          &lt;/span&gt;` |
| 494 | `          &lt;div&gt;` |
| 495 | `            &lt;h3 className="text-base font-semibold text-[#142235]"&gt;` |
| 496 | `              Audio delivery` |
| 497 | `            &lt;/h3&gt;` |
| 498 | `            &lt;p className="mt-1 max-w-2xl text-sm leading-6 text-[#5D665F]"&gt;` |
| 499 | `              {audio.reason}` |
| 500 | `            &lt;/p&gt;` |
| 501 | `          &lt;/div&gt;` |
| 502 | `        &lt;/div&gt;` |
| 503 | `        &lt;Pill tone="amber"&gt;Not evaluated&lt;/Pill&gt;` |
| 504 | `      &lt;/div&gt;` |
| 505 | `      &lt;div className="mt-4 grid gap-3 sm:grid-cols-2"&gt;` |
| 506 | `        {metricRows.map(([label, metric]) =&gt; (` |
| 507 | `          &lt;div` |
| 508 | `            key={label}` |
| 509 | `            className="rounded-xl border border-[#E9E3D2] bg-white/70 px-3 py-3"` |
| 510 | `          &gt;` |
| 511 | `            &lt;div className="flex items-center justify-between gap-2"&gt;` |
| 512 | `              &lt;p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B623F]"&gt;` |
| 513 | `                {label}` |
| 514 | `              &lt;/p&gt;` |
| 515 | `              &lt;Pill tone="slate"&gt;Not available&lt;/Pill&gt;` |
| 516 | `            &lt;/div&gt;` |
| 517 | `            &lt;p className="mt-2 text-xs leading-5 text-[#6B726B]"&gt;` |
| 518 | `              {metric.assessment}` |
| 519 | `            &lt;/p&gt;` |
| 520 | `          &lt;/div&gt;` |
| 521 | `        ))}` |
| 522 | `      &lt;/div&gt;` |
| 523 | `    &lt;/ReportCard&gt;` |
| 524 | `  );` |
| 525 | `}` |
| 526 | `` |
| 527 | `function CodeSubmissionCard({` |
| 528 | `  submission,` |
| 529 | `}: {` |
| 530 | `  submission: InterviewIntelligenceReport['problem_solving_analysis']['submissions'][number];` |
| 531 | `}) {` |
| 532 | `  const executionTone =` |
| 533 | `    submission.execution_status === 'executed_successfully'` |
| 534 | `      ? 'emerald'` |
| 535 | `      : submission.execution_status === 'execution_failed'` |
| 536 | `        ? 'red'` |
| 537 | `        : 'slate';` |
| 538 | `` |
| 539 | `  const facets: Array&lt;[string, string]&gt; = [` |
| 540 | `    ['Problem understanding', submission.problem_understanding],` |
| 541 | `    ['Approach selection', submission.approach_selection],` |
| 542 | `    ['Logical reasoning', submission.logical_reasoning],` |
| 543 | `    ['Algorithm selection', submission.algorithm_selection],` |
| 544 | `    ['Edge cases', submission.edge_cases],` |
| 545 | `    ['Optimization', submission.optimization],` |
| 546 | `    ['Time complexity', submission.time_complexity],` |
| 547 | `    ['Space complexity', submission.space_complexity],` |
| 548 | `    ['Code quality', submission.code_quality],` |
| 549 | `  ];` |
| 550 | `` |
| 551 | `  return (` |
| 552 | `    &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 553 | `      &lt;div className="flex flex-wrap items-start justify-between gap-3"&gt;` |
| 554 | `        &lt;div&gt;` |
| 555 | `          &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 556 | `            &lt;Pill tone="navy"&gt;` |
| 557 | `              Submission {submission.submission_index}` |
| 558 | `            &lt;/Pill&gt;` |
| 559 | `            &lt;Pill tone="slate"&gt;{submission.language}&lt;/Pill&gt;` |
| 560 | `            &lt;Pill tone={executionTone}&gt;` |
| 561 | `              {humanize(submission.execution_status)}` |
| 562 | `            &lt;/Pill&gt;` |
| 563 | `            {submission.analysis_status !== 'complete' && (` |
| 564 | `              &lt;Pill tone="amber"&gt;{humanize(submission.analysis_status)}&lt;/Pill&gt;` |
| 565 | `            )}` |
| 566 | `          &lt;/div&gt;` |
| 567 | `          &lt;h3 className="mt-3 text-lg font-semibold tracking-[-0.02em] text-[#142235]"&gt;` |
| 568 | `            Code review` |
| 569 | `          &lt;/h3&gt;` |
| 570 | `        &lt;/div&gt;` |
| 571 | `        &lt;ScoreMark score={submission.score} size="sm" /&gt;` |
| 572 | `      &lt;/div&gt;` |
| 573 | `` |
| 574 | `      {submission.execution_summary && (` |
| 575 | `        &lt;p className="mt-3 rounded-xl bg-[#F8F8F5] px-3 py-2 text-xs leading-5 text-[#5D665F]"&gt;` |
| 576 | `          {submission.execution_summary}` |
| 577 | `        &lt;/p&gt;` |
| 578 | `      )}` |
| 579 | `` |
| 580 | `      &lt;div className="mt-5 grid gap-4 sm:grid-cols-2"&gt;` |
| 581 | `        {facets.map(([label, value]) =&gt; (` |
| 582 | `          &lt;FieldBlock key={label} label={label}&gt;` |
| 583 | `            {value}` |
| 584 | `          &lt;/FieldBlock&gt;` |
| 585 | `        ))}` |
| 586 | `      &lt;/div&gt;` |
| 587 | `` |
| 588 | `      &lt;div className="mt-5 border-t border-[#ECEAE2] pt-4"&gt;` |
| 589 | `        &lt;FieldBlock label="Score reasoning"&gt;` |
| 590 | `          {submission.score.justification}` |
| 591 | `        &lt;/FieldBlock&gt;` |
| 592 | `        {submission.score.evidence.length &gt; 0 && (` |
| 593 | `          &lt;div className="mt-4"&gt;` |
| 594 | `            &lt;EvidenceList evidence={submission.score.evidence} maxItems={2} /&gt;` |
| 595 | `          &lt;/div&gt;` |
| 596 | `        )}` |
| 597 | `      &lt;/div&gt;` |
| 598 | `` |
| 599 | `      &lt;details className="group mt-4 border-t border-[#ECEAE2] pt-4"&gt;` |
| 600 | `        &lt;summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#273D55] [&::-webkit-details-marker]:hidden"&gt;` |
| 601 | `          View submitted code` |
| 602 | `          &lt;ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" /&gt;` |
| 603 | `        &lt;/summary&gt;` |
| 604 | `        &lt;pre className="mt-3 max-h-[420px] overflow-auto rounded-xl bg-[#142235] p-4 text-xs leading-6 text-[#E7F2EC]"&gt;` |
| 605 | `          &lt;code&gt;{submission.code}&lt;/code&gt;` |
| 606 | `        &lt;/pre&gt;` |
| 607 | `      &lt;/details&gt;` |
| 608 | `    &lt;/ReportCard&gt;` |
| 609 | `  );` |
| 610 | `}` |
| 611 | `` |
| 612 | `export function TranscriptAppendix({` |
| 613 | `  transcript,` |
| 614 | `}: {` |
| 615 | `  transcript?: ConversationMessage[] \| null;` |
| 616 | `}) {` |
| 617 | `  const messages = (transcript ?? []).filter(` |
| 618 | `    (message) =&gt; message.role !== 'system' && message.content?.trim()` |
| 619 | `  );` |
| 620 | `` |
| 621 | `  if (!messages.length) return null;` |
| 622 | `` |
| 623 | `  return (` |
| 624 | `    &lt;details className="report-card group rounded-2xl border border-[#DEDCD3] bg-white"&gt;` |
| 625 | `      &lt;summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden"&gt;` |
| 626 | `        &lt;div className="flex items-center gap-3"&gt;` |
| 627 | `          &lt;span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DEDCD3] bg-[#F8F8F5] text-[#273D55]"&gt;` |
| 628 | `            &lt;FileText className="h-4 w-4" /&gt;` |
| 629 | `          &lt;/span&gt;` |
| 630 | `          &lt;div&gt;` |
| 631 | `            &lt;h2 className="text-base font-semibold text-[#142235]"&gt;` |
| 632 | `              Appendix: full interview transcript` |
| 633 | `            &lt;/h2&gt;` |
| 634 | `            &lt;p className="mt-0.5 text-xs text-[#7A8178]"&gt;` |
| 635 | `              {messages.length} stored message{messages.length === 1 ? '' : 's'}.` |
| 636 | `              Shown for verification.` |
| 637 | `            &lt;/p&gt;` |
| 638 | `          &lt;/div&gt;` |
| 639 | `        &lt;/div&gt;` |
| 640 | `        &lt;ChevronDown className="h-4 w-4 shrink-0 text-[#7A8178] transition-transform group-open:rotate-180" /&gt;` |
| 641 | `      &lt;/summary&gt;` |
| 642 | `      &lt;div className="space-y-4 border-t border-[#ECEAE2] p-5"&gt;` |
| 643 | `        {messages.map((message, index) =&gt; (` |
| 644 | `          &lt;div` |
| 645 | `            key={`${message.role}-${index}`}` |
| 646 | `            className={cn(` |
| 647 | `              'max-w-[92%] rounded-2xl px-4 py-3',` |
| 648 | `              message.role === 'user'` |
| 649 | `                ? 'ml-auto border border-[#B9DCCB] bg-[#F1F8F4]'` |
| 650 | `                : 'mr-auto border border-[#E3E1D8] bg-[#F8F8F5]'` |
| 651 | `            )}` |
| 652 | `          &gt;` |
| 653 | `            &lt;p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A8178]"&gt;` |
| 654 | `              {message.role === 'user' ? 'Candidate' : 'Interviewer'}` |
| 655 | `            &lt;/p&gt;` |
| 656 | `            &lt;p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-[#334039]"&gt;` |
| 657 | `              {message.content}` |
| 658 | `            &lt;/p&gt;` |
| 659 | `          &lt;/div&gt;` |
| 660 | `        ))}` |
| 661 | `      &lt;/div&gt;` |
| 662 | `    &lt;/details&gt;` |
| 663 | `  );` |
| 664 | `}` |
| 665 | `` |
| 666 | `export function InterviewIntelligenceReportView({` |
| 667 | `  report,` |
| 668 | `  transcript,` |
| 669 | `  onRegenerate,` |
| 670 | `  isRegenerating = false,` |
| 671 | `}: {` |
| 672 | `  report: InterviewIntelligenceReport;` |
| 673 | `  transcript?: ConversationMessage[] \| null;` |
| 674 | `  onRegenerate?: () =&gt; void;` |
| 675 | `  isRegenerating?: boolean;` |
| 676 | `}) {` |
| 677 | `  const executive = report.executive_summary;` |
| 678 | `  const roadmap = report.learning_roadmap;` |
| 679 | `  const communication = report.communication_analysis;` |
| 680 | `  const mistakes = report.mistake_intelligence;` |
| 681 | `  const problemSolving = report.problem_solving_analysis;` |
| 682 | `` |
| 683 | `  return (` |
| 684 | `    &lt;div className="intelligence-report min-h-full bg-[#F8F8F5] text-[#142235]"&gt;` |
| 685 | `      &lt;header className="report-no-print border-b border-[#DCDAD0] bg-[#142235] text-white"&gt;` |
| 686 | `        &lt;div className="mx-auto max-w-[1180px] px-4 py-7 sm:px-6 lg:px-10 lg:py-9"&gt;` |
| 687 | `          &lt;div className="flex flex-wrap items-start justify-between gap-6"&gt;` |
| 688 | `            &lt;div className="min-w-0"&gt;` |
| 689 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9FE0C4]"&gt;` |
| 690 | `                Interview Intelligence Report` |
| 691 | `              &lt;/p&gt;` |
| 692 | `              &lt;h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl"&gt;` |
| 693 | `                {report.candidate.name}` |
| 694 | `              &lt;/h1&gt;` |
| 695 | `              &lt;p className="mt-2 text-sm font-medium text-white/60 sm:text-base"&gt;` |
| 696 | `                {report.interview.title}` |
| 697 | `              &lt;/p&gt;` |
| 698 | `            &lt;/div&gt;` |
| 699 | `            &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 700 | `              &lt;button` |
| 701 | `                type="button"` |
| 702 | `                onClick={() =&gt; window.print()}` |
| 703 | `                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"` |
| 704 | `              &gt;` |
| 705 | `                &lt;Printer className="h-3.5 w-3.5" /&gt;` |
| 706 | `                Print report` |
| 707 | `              &lt;/button&gt;` |
| 708 | `              {onRegenerate && (` |
| 709 | `                &lt;button` |
| 710 | `                  type="button"` |
| 711 | `                  onClick={onRegenerate}` |
| 712 | `                  disabled={isRegenerating}` |
| 713 | `                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"` |
| 714 | `                &gt;` |
| 715 | `                  &lt;RefreshCw` |
| 716 | `                    className={cn(` |
| 717 | `                      'h-3.5 w-3.5',` |
| 718 | `                      isRegenerating && 'animate-spin'` |
| 719 | `                    )}` |
| 720 | `                  /&gt;` |
| 721 | `                  {isRegenerating ? 'Rebuilding' : 'Regenerate'}` |
| 722 | `                &lt;/button&gt;` |
| 723 | `              )}` |
| 724 | `            &lt;/div&gt;` |
| 725 | `          &lt;/div&gt;` |
| 726 | `` |
| 727 | `          &lt;dl className="mt-8 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-2 lg:grid-cols-4"&gt;` |
| 728 | `            &lt;MetaItem` |
| 729 | `              label="Completed"` |
| 730 | `              value={formatReportDate(report.interview.completed_at)}` |
| 731 | `            /&gt;` |
| 732 | `            &lt;MetaItem` |
| 733 | `              label="Duration"` |
| 734 | `              value={` |
| 735 | `                report.interview.duration_minutes !== null` |
| 736 | `                  ? `${report.interview.duration_minutes} minutes`` |
| 737 | `                  : 'Not recorded'` |
| 738 | `              }` |
| 739 | `            /&gt;` |
| 740 | `            &lt;MetaItem` |
| 741 | `              label="Questions answered"` |
| 742 | `              value={`${report.interview.answered_question_count} of ${report.interview.question_count}`}` |
| 743 | `            /&gt;` |
| 744 | `            &lt;MetaItem` |
| 745 | `              label="Code submissions"` |
| 746 | `              value={report.interview.code_submission_count}` |
| 747 | `            /&gt;` |
| 748 | `          &lt;/dl&gt;` |
| 749 | `        &lt;/div&gt;` |
| 750 | `      &lt;/header&gt;` |
| 751 | `` |
| 752 | `      &lt;div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12"&gt;` |
| 753 | `        &lt;div className="lg:grid lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-12"&gt;` |
| 754 | `          &lt;aside className="report-no-print hidden lg:block"&gt;` |
| 755 | `            &lt;div className="sticky top-8"&gt;` |
| 756 | `              &lt;p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A8178]"&gt;` |
| 757 | `                Contents` |
| 758 | `              &lt;/p&gt;` |
| 759 | `              &lt;nav className="mt-3 space-y-1"&gt;` |
| 760 | `                {SECTION_LINKS.map((section) =&gt; (` |
| 761 | `                  &lt;a` |
| 762 | `                    key={section.id}` |
| 763 | `                    href={`#${section.id}`}` |
| 764 | `                    className="group flex items-center gap-3 rounded-lg px-2 py-1.5 text-xs font-medium text-[#5D665F] transition hover:bg-white hover:text-[#142235]"` |
| 765 | `                  &gt;` |
| 766 | `                    &lt;span className="font-mono text-[10px] text-[#9A9F97] group-hover:text-[#15966A]"&gt;` |
| 767 | `                      {section.letter}` |
| 768 | `                    &lt;/span&gt;` |
| 769 | `                    {section.label}` |
| 770 | `                  &lt;/a&gt;` |
| 771 | `                ))}` |
| 772 | `              &lt;/nav&gt;` |
| 773 | `              &lt;div className="mt-6 border-t border-[#DEDCD3] pt-4"&gt;` |
| 774 | `                &lt;p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8178]"&gt;` |
| 775 | `                  Generated` |
| 776 | `                &lt;/p&gt;` |
| 777 | `                &lt;p className="mt-1 text-xs leading-5 text-[#5D665F]"&gt;` |
| 778 | `                  {formatReportDateTime(report.generated_at)}` |
| 779 | `                &lt;/p&gt;` |
| 780 | `                &lt;p className="mt-2 text-[10px] leading-4 text-[#8A9189]"&gt;` |
| 781 | `                  Practice assessment only. Not a hiring decision.` |
| 782 | `                &lt;/p&gt;` |
| 783 | `              &lt;/div&gt;` |
| 784 | `            &lt;/div&gt;` |
| 785 | `          &lt;/aside&gt;` |
| 786 | `` |
| 787 | `          &lt;main className="min-w-0 space-y-12"&gt;` |
| 788 | `            &lt;ReportSection` |
| 789 | `              id="executive-summary"` |
| 790 | `              letter="A"` |
| 791 | `              title="Executive Summary"` |
| 792 | `              description="A concise, evidence-backed reading of how this interview went, where the strongest signals were, and what matters most next."` |
| 793 | `            &gt;` |
| 794 | `              &lt;ReportCard className="overflow-hidden"&gt;` |
| 795 | `                &lt;div className="grid lg:grid-cols-[230px_minmax(0,1fr)]"&gt;` |
| 796 | `                  &lt;div className="flex flex-col justify-center border-b border-[#ECEAE2] bg-[#FBFAF6] p-6 lg:border-b-0 lg:border-r"&gt;` |
| 797 | `                    &lt;ScoreMark` |
| 798 | `                      score={{` |
| 799 | `                        value: executive.overall_score,` |
| 800 | `                        classification: executive.score_classification,` |
| 801 | `                        justification: executive.score_interpretation,` |
| 802 | `                        evidence: [],` |
| 803 | `                      }}` |
| 804 | `                      size="xl"` |
| 805 | `                      label="Overall performance"` |
| 806 | `                    /&gt;` |
| 807 | `                    &lt;p className="mt-4 text-xs leading-5 text-[#6B726B]"&gt;` |
| 808 | `                      {executive.score_interpretation}` |
| 809 | `                    &lt;/p&gt;` |
| 810 | `                  &lt;/div&gt;` |
| 811 | `                  &lt;div className="p-6"&gt;` |
| 812 | `                    &lt;p className="text-base leading-8 text-[#2C3B33] sm:text-lg"&gt;` |
| 813 | `                      {executive.performance_narrative}` |
| 814 | `                    &lt;/p&gt;` |
| 815 | `                    &lt;div className="mt-5 grid gap-5 sm:grid-cols-2"&gt;` |
| 816 | `                      &lt;FieldBlock label="Interviewer impression"&gt;` |
| 817 | `                        {executive.interviewer_impression}` |
| 818 | `                      &lt;/FieldBlock&gt;` |
| 819 | `                      &lt;FieldBlock label="Most important improvement"&gt;` |
| 820 | `                        {executive.most_important_improvement}` |
| 821 | `                      &lt;/FieldBlock&gt;` |
| 822 | `                    &lt;/div&gt;` |
| 823 | `                  &lt;/div&gt;` |
| 824 | `                &lt;/div&gt;` |
| 825 | `              &lt;/ReportCard&gt;` |
| 826 | `` |
| 827 | `              &lt;div className="grid gap-4 md:grid-cols-2"&gt;` |
| 828 | `                &lt;ReportCard className="p-5"&gt;` |
| 829 | `                  &lt;div className="flex items-center gap-2"&gt;` |
| 830 | `                    &lt;CheckCircle2 className="h-4 w-4 text-[#15966A]" /&gt;` |
| 831 | `                    &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 832 | `                      Strengths supported by evidence` |
| 833 | `                    &lt;/h3&gt;` |
| 834 | `                  &lt;/div&gt;` |
| 835 | `                  &lt;BulletList` |
| 836 | `                    items={executive.strengths}` |
| 837 | `                    tone="positive"` |
| 838 | `                    emptyLabel="No evidence-backed strength was identified."` |
| 839 | `                    className="mt-3"` |
| 840 | `                  /&gt;` |
| 841 | `                &lt;/ReportCard&gt;` |
| 842 | `                &lt;ReportCard className="p-5"&gt;` |
| 843 | `                  &lt;div className="flex items-center gap-2"&gt;` |
| 844 | `                    &lt;AlertTriangle className="h-4 w-4 text-[#B7791F]" /&gt;` |
| 845 | `                    &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 846 | `                      Critical weaknesses` |
| 847 | `                    &lt;/h3&gt;` |
| 848 | `                  &lt;/div&gt;` |
| 849 | `                  &lt;BulletList` |
| 850 | `                    items={executive.critical_weaknesses}` |
| 851 | `                    tone="negative"` |
| 852 | `                    emptyLabel="No critical weakness was identified."` |
| 853 | `                    className="mt-3"` |
| 854 | `                  /&gt;` |
| 855 | `                &lt;/ReportCard&gt;` |
| 856 | `              &lt;/div&gt;` |
| 857 | `` |
| 858 | `              &lt;AvailabilityPanel report={report} /&gt;` |
| 859 | `            &lt;/ReportSection&gt;` |
| 860 | `` |
| 861 | `            &lt;ReportSection` |
| 862 | `              id="competencies"` |
| 863 | `              letter="B"` |
| 864 | `              title="Competency Evaluation"` |
| 865 | `              description="Six interview competencies scored only where the recorded evidence supports a judgement. A missing score means the interview did not provide enough evidence, not that performance was average."` |
| 866 | `            &gt;` |
| 867 | `              &lt;div className="grid gap-4 xl:grid-cols-2"&gt;` |
| 868 | `                {report.competency_evaluations.map((competency) =&gt; (` |
| 869 | `                  &lt;CompetencyCard` |
| 870 | `                    key={competency.key}` |
| 871 | `                    competency={competency}` |
| 872 | `                  /&gt;` |
| 873 | `                ))}` |
| 874 | `              &lt;/div&gt;` |
| 875 | `            &lt;/ReportSection&gt;` |
| 876 | `` |
| 877 | `            &lt;ReportSection` |
| 878 | `              id="questions"` |
| 879 | `              letter="C"` |
| 880 | `              title="Question-by-Question Analysis"` |
| 881 | `              description="Each recorded question is paired with the candidate answer and assessed against the interviewer expectation. Expand a question to inspect the reasoning and evidence."` |
| 882 | `            &gt;` |
| 883 | `              {report.question_analyses.length === 0 ? (` |
| 884 | `                &lt;EmptyState` |
| 885 | `                  title="No questions were recorded"` |
| 886 | `                  message="The interview transcript did not contain a question that could be paired with an answer."` |
| 887 | `                /&gt;` |
| 888 | `              ) : (` |
| 889 | `                &lt;div className="space-y-3"&gt;` |
| 890 | `                  {report.question_analyses.map((analysis, index) =&gt; (` |
| 891 | `                    &lt;QuestionAnalysisCard` |
| 892 | `                      key={analysis.question_number}` |
| 893 | `                      analysis={analysis}` |
| 894 | `                      defaultOpen={index === 0}` |
| 895 | `                    /&gt;` |
| 896 | `                  ))}` |
| 897 | `                &lt;/div&gt;` |
| 898 | `              )}` |
| 899 | `            &lt;/ReportSection&gt;` |
| 900 | `` |
| 901 | `            &lt;ReportSection` |
| 902 | `              id="mistakes"` |
| 903 | `              letter="D"` |
| 904 | `              title="Mistake Intelligence"` |
| 905 | `              description="Mistakes are listed only when a specific answer supports them. A repeated pattern is claimed only when it appears in at least two different questions."` |
| 906 | `            &gt;` |
| 907 | `              &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 908 | `                &lt;p className="text-sm leading-7 text-[#3F4A43]"&gt;` |
| 909 | `                  {mistakes.summary}` |
| 910 | `                &lt;/p&gt;` |
| 911 | `                {mistakes.positive_note && (` |
| 912 | `                  &lt;div className="mt-4 rounded-xl border border-[#B9DCCB] bg-[#F1F8F4] px-4 py-3"&gt;` |
| 913 | `                    &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0E6B4B]"&gt;` |
| 914 | `                      What to preserve` |
| 915 | `                    &lt;/p&gt;` |
| 916 | `                    &lt;p className="mt-1 text-sm leading-6 text-[#2C4B3C]"&gt;` |
| 917 | `                      {mistakes.positive_note}` |
| 918 | `                    &lt;/p&gt;` |
| 919 | `                  &lt;/div&gt;` |
| 920 | `                )}` |
| 921 | `              &lt;/ReportCard&gt;` |
| 922 | `` |
| 923 | `              {mistakes.mistakes.length === 0 ? (` |
| 924 | `                &lt;EmptyState` |
| 925 | `                  title="No evidence-backed mistakes were identified"` |
| 926 | `                  message="This does not mean the interview was flawless. It means no clear error was supported strongly enough by the stored answers to report as a mistake."` |
| 927 | `                /&gt;` |
| 928 | `              ) : (` |
| 929 | `                &lt;div className="space-y-4"&gt;` |
| 930 | `                  {mistakes.mistakes.map((mistake, index) =&gt; (` |
| 931 | `                    &lt;MistakeCard` |
| 932 | `                      key={`${mistake.title}-${index}`}` |
| 933 | `                      mistake={mistake}` |
| 934 | `                    /&gt;` |
| 935 | `                  ))}` |
| 936 | `                &lt;/div&gt;` |
| 937 | `              )}` |
| 938 | `            &lt;/ReportSection&gt;` |
| 939 | `` |
| 940 | `            &lt;ReportSection` |
| 941 | `              id="communication"` |
| 942 | `              letter="E"` |
| 943 | `              title="Communication Analysis"` |
| 944 | `              description="Communication is assessed from the transcript only. Audio delivery is shown separately and is never inferred when no recording or timing data exists."` |
| 945 | `            &gt;` |
| 946 | `              &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 947 | `                &lt;p className="text-sm leading-7 text-[#3F4A43]"&gt;` |
| 948 | `                  {communication.summary}` |
| 949 | `                &lt;/p&gt;` |
| 950 | `              &lt;/ReportCard&gt;` |
| 951 | `` |
| 952 | `              &lt;div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"&gt;` |
| 953 | `                &lt;MetricCard label="Clarity" metric={communication.clarity} /&gt;` |
| 954 | `                &lt;MetricCard` |
| 955 | `                  label="Explanation structure"` |
| 956 | `                  metric={communication.explanation_structure}` |
| 957 | `                /&gt;` |
| 958 | `                &lt;MetricCard` |
| 959 | `                  label="Repetition"` |
| 960 | `                  metric={communication.repetition}` |
| 961 | `                /&gt;` |
| 962 | `                &lt;MetricCard` |
| 963 | `                  label="Filler words"` |
| 964 | `                  metric={communication.filler_words}` |
| 965 | `                /&gt;` |
| 966 | `                &lt;MetricCard label="Relevance" metric={communication.relevance} /&gt;` |
| 967 | `                &lt;MetricCard` |
| 968 | `                  label="Conciseness"` |
| 969 | `                  metric={communication.conciseness}` |
| 970 | `                /&gt;` |
| 971 | `              &lt;/div&gt;` |
| 972 | `` |
| 973 | `              &lt;AudioPanel communication={communication} /&gt;` |
| 974 | `            &lt;/ReportSection&gt;` |
| 975 | `` |
| 976 | `            &lt;ReportSection` |
| 977 | `              id="problem-solving"` |
| 978 | `              letter="F"` |
| 979 | `              title="Problem-Solving & Code Analysis"` |
| 980 | `              description="Code is reviewed only from submissions that were actually stored. Execution output, complexity, and quality are reported as recorded, not assumed."` |
| 981 | `            &gt;` |
| 982 | `              {problemSolving.submissions.length === 0 ? (` |
| 983 | `                &lt;EmptyState` |
| 984 | `                  title="Code-based problem-solving was not evaluated"` |
| 985 | `                  message={` |
| 986 | `                    problemSolving.missing_data_note \|\|` |
| 987 | `                    problemSolving.summary` |
| 988 | `                  }` |
| 989 | `                /&gt;` |
| 990 | `              ) : (` |
| 991 | `                &lt;div className="space-y-4"&gt;` |
| 992 | `                  &lt;ReportCard className="p-5"&gt;` |
| 993 | `                    &lt;p className="text-sm leading-7 text-[#3F4A43]"&gt;` |
| 994 | `                      {problemSolving.summary}` |
| 995 | `                    &lt;/p&gt;` |
| 996 | `                  &lt;/ReportCard&gt;` |
| 997 | `                  {problemSolving.submissions.map((submission) =&gt; (` |
| 998 | `                    &lt;CodeSubmissionCard` |
| 999 | `                      key={submission.submission_index}` |
| 1000 | `                      submission={submission}` |
| 1001 | `                    /&gt;` |
| 1002 | `                  ))}` |
| 1003 | `                &lt;/div&gt;` |
| 1004 | `              )}` |
| 1005 | `            &lt;/ReportSection&gt;` |
| 1006 | `` |
| 1007 | `            &lt;ReportSection` |
| 1008 | `              id="answer-comparison"` |
| 1009 | `              letter="G"` |
| 1010 | `              title="Ideal Answer Comparison"` |
| 1011 | `              description="Selected answers are shown next to an improved version and an interview-level excellent answer, with the specific differences that matter."` |
| 1012 | `            &gt;` |
| 1013 | `              {report.ideal_answer_comparisons.length === 0 ? (` |
| 1014 | `                &lt;EmptyState` |
| 1015 | `                  title="No comparison was selected"` |
| 1016 | `                  message="An ideal-answer comparison requires a recorded candidate answer and an evidence-backed expectation for the same question."` |
| 1017 | `                /&gt;` |
| 1018 | `              ) : (` |
| 1019 | `                &lt;div className="space-y-5"&gt;` |
| 1020 | `                  {report.ideal_answer_comparisons.map((comparison) =&gt; (` |
| 1021 | `                    &lt;ReportCard` |
| 1022 | `                      key={comparison.question_number}` |
| 1023 | `                      className="p-5 sm:p-6"` |
| 1024 | `                    &gt;` |
| 1025 | `                      &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 1026 | `                        &lt;span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#142235] font-mono text-xs font-semibold text-white"&gt;` |
| 1027 | `                          {String(comparison.question_number).padStart(2, '0')}` |
| 1028 | `                        &lt;/span&gt;` |
| 1029 | `                        &lt;h3 className="text-base font-semibold text-[#142235]"&gt;` |
| 1030 | `                          Question {comparison.question_number}` |
| 1031 | `                        &lt;/h3&gt;` |
| 1032 | `                        &lt;Pill tone="navy" className="ml-auto"&gt;` |
| 1033 | `                          Side-by-side` |
| 1034 | `                        &lt;/Pill&gt;` |
| 1035 | `                      &lt;/div&gt;` |
| 1036 | `                      &lt;p className="mt-3 text-sm leading-6 text-[#5D665F]"&gt;` |
| 1037 | `                        {comparison.selection_reason}` |
| 1038 | `                      &lt;/p&gt;` |
| 1039 | `` |
| 1040 | `                      &lt;div className="mt-5 grid gap-4 xl:grid-cols-3"&gt;` |
| 1041 | `                        &lt;FieldBlock label="Your answer"&gt;` |
| 1042 | `                          &lt;div className="h-full whitespace-pre-wrap rounded-xl border border-[#E3E1D8] bg-[#F8F8F5] p-3"&gt;` |
| 1043 | `                            {comparison.original_answer}` |
| 1044 | `                          &lt;/div&gt;` |
| 1045 | `                        &lt;/FieldBlock&gt;` |
| 1046 | `                        &lt;FieldBlock label="Improved version"&gt;` |
| 1047 | `                          &lt;div className="h-full whitespace-pre-wrap rounded-xl border border-[#EAD9B5] bg-[#FDF9EF] p-3"&gt;` |
| 1048 | `                            {comparison.improved_answer}` |
| 1049 | `                          &lt;/div&gt;` |
| 1050 | `                        &lt;/FieldBlock&gt;` |
| 1051 | `                        &lt;FieldBlock label="Excellent answer"&gt;` |
| 1052 | `                          &lt;div className="h-full whitespace-pre-wrap rounded-xl border border-[#B9DCCB] bg-[#F3FAF6] p-3"&gt;` |
| 1053 | `                            {comparison.excellent_answer}` |
| 1054 | `                          &lt;/div&gt;` |
| 1055 | `                        &lt;/FieldBlock&gt;` |
| 1056 | `                      &lt;/div&gt;` |
| 1057 | `` |
| 1058 | `                      &lt;div className="mt-5 border-t border-[#ECEAE2] pt-4"&gt;` |
| 1059 | `                        &lt;FieldBlock label="Why the excellent answer is stronger"&gt;` |
| 1060 | `                          &lt;BulletList` |
| 1061 | `                            items={comparison.why_excellent_is_better}` |
| 1062 | `                            tone="missing"` |
| 1063 | `                            emptyLabel="No specific difference was recorded."` |
| 1064 | `                          /&gt;` |
| 1065 | `                        &lt;/FieldBlock&gt;` |
| 1066 | `                      &lt;/div&gt;` |
| 1067 | `                    &lt;/ReportCard&gt;` |
| 1068 | `                  ))}` |
| 1069 | `                &lt;/div&gt;` |
| 1070 | `              )}` |
| 1071 | `            &lt;/ReportSection&gt;` |
| 1072 | `` |
| 1073 | `            &lt;ReportSection` |
| 1074 | `              id="roadmap"` |
| 1075 | `              letter="H"` |
| 1076 | `              title="Personalized Learning Roadmap"` |
| 1077 | `              description="A short plan built directly from the gaps in this interview. It prioritizes a small number of high-leverage improvements instead of a generic study list."` |
| 1078 | `            &gt;` |
| 1079 | `              &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 1080 | `                &lt;div className="flex items-start gap-3"&gt;` |
| 1081 | `                  &lt;Target className="mt-0.5 h-4 w-4 shrink-0 text-[#15966A]" /&gt;` |
| 1082 | `                  &lt;p className="text-sm leading-7 text-[#3F4A43]"&gt;` |
| 1083 | `                    {roadmap.summary}` |
| 1084 | `                  &lt;/p&gt;` |
| 1085 | `                &lt;/div&gt;` |
| 1086 | `              &lt;/ReportCard&gt;` |
| 1087 | `` |
| 1088 | `              {roadmap.top_priorities.length &gt; 0 && (` |
| 1089 | `                &lt;div&gt;` |
| 1090 | `                  &lt;h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#7A8178]"&gt;` |
| 1091 | `                    Top priorities` |
| 1092 | `                  &lt;/h3&gt;` |
| 1093 | `                  &lt;div className="mt-3 space-y-3"&gt;` |
| 1094 | `                    {roadmap.top_priorities.map((priority) =&gt; (` |
| 1095 | `                      &lt;ReportCard` |
| 1096 | `                        key={`${priority.rank}-${priority.weakness}`}` |
| 1097 | `                        className="p-5"` |
| 1098 | `                      &gt;` |
| 1099 | `                        &lt;div className="flex items-start gap-4"&gt;` |
| 1100 | `                          &lt;span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B9DCCB] bg-[#F1F8F4] text-sm font-semibold text-[#0E6B4B]"&gt;` |
| 1101 | `                            {priority.rank}` |
| 1102 | `                          &lt;/span&gt;` |
| 1103 | `                          &lt;div className="min-w-0 flex-1"&gt;` |
| 1104 | `                            &lt;div className="flex flex-wrap items-center gap-2"&gt;` |
| 1105 | `                              &lt;h4 className="text-base font-semibold leading-6 text-[#142235]"&gt;` |
| 1106 | `                                {priority.weakness}` |
| 1107 | `                              &lt;/h4&gt;` |
| 1108 | `                              {priority.evidence_question_numbers.length &gt;` |
| 1109 | `                                0 && (` |
| 1110 | `                                &lt;Pill tone="navy"&gt;` |
| 1111 | `                                  {questionRefs(` |
| 1112 | `                                    priority.evidence_question_numbers` |
| 1113 | `                                  )}` |
| 1114 | `                                &lt;/Pill&gt;` |
| 1115 | `                              )}` |
| 1116 | `                              {priority.competency_keys.map((key) =&gt; (` |
| 1117 | `                                &lt;Pill key={key} tone="slate"&gt;` |
| 1118 | `                                  {humanize(key)}` |
| 1119 | `                                &lt;/Pill&gt;` |
| 1120 | `                              ))}` |
| 1121 | `                            &lt;/div&gt;` |
| 1122 | `                            &lt;div className="mt-3 grid gap-3 md:grid-cols-2"&gt;` |
| 1123 | `                              &lt;FieldBlock label="Why this comes first"&gt;` |
| 1124 | `                                {priority.why_priority}` |
| 1125 | `                              &lt;/FieldBlock&gt;` |
| 1126 | `                              &lt;FieldBlock label="Action"&gt;` |
| 1127 | `                                {priority.action}` |
| 1128 | `                              &lt;/FieldBlock&gt;` |
| 1129 | `                            &lt;/div&gt;` |
| 1130 | `                          &lt;/div&gt;` |
| 1131 | `                        &lt;/div&gt;` |
| 1132 | `                      &lt;/ReportCard&gt;` |
| 1133 | `                    ))}` |
| 1134 | `                  &lt;/div&gt;` |
| 1135 | `                &lt;/div&gt;` |
| 1136 | `              )}` |
| 1137 | `` |
| 1138 | `              {(roadmap.concepts_to_study.length &gt; 0 \|\|` |
| 1139 | `                roadmap.practical_exercises.length &gt; 0) && (` |
| 1140 | `                &lt;div className="grid gap-4 xl:grid-cols-2"&gt;` |
| 1141 | `                  {roadmap.concepts_to_study.length &gt; 0 && (` |
| 1142 | `                    &lt;ReportCard className="p-5"&gt;` |
| 1143 | `                      &lt;div className="flex items-center gap-2"&gt;` |
| 1144 | `                        &lt;BookOpen className="h-4 w-4 text-[#15966A]" /&gt;` |
| 1145 | `                        &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1146 | `                          Concepts to study` |
| 1147 | `                        &lt;/h3&gt;` |
| 1148 | `                      &lt;/div&gt;` |
| 1149 | `                      &lt;div className="mt-4 space-y-3"&gt;` |
| 1150 | `                        {roadmap.concepts_to_study.map((concept, index) =&gt; (` |
| 1151 | `                          &lt;div` |
| 1152 | `                            key={`${concept.concept}-${index}`}` |
| 1153 | `                            className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-3"` |
| 1154 | `                          &gt;` |
| 1155 | `                            &lt;p className="text-sm font-semibold text-[#142235]"&gt;` |
| 1156 | `                              {concept.concept}` |
| 1157 | `                            &lt;/p&gt;` |
| 1158 | `                            &lt;p className="mt-1 text-sm leading-6 text-[#5D665F]"&gt;` |
| 1159 | `                              {concept.why_it_matters}` |
| 1160 | `                            &lt;/p&gt;` |
| 1161 | `                            {concept.evidence_question_numbers.length &gt; 0 && (` |
| 1162 | `                              &lt;p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A8178]"&gt;` |
| 1163 | `                                {questionRefs(` |
| 1164 | `                                  concept.evidence_question_numbers` |
| 1165 | `                                )}` |
| 1166 | `                              &lt;/p&gt;` |
| 1167 | `                            )}` |
| 1168 | `                          &lt;/div&gt;` |
| 1169 | `                        ))}` |
| 1170 | `                      &lt;/div&gt;` |
| 1171 | `                    &lt;/ReportCard&gt;` |
| 1172 | `                  )}` |
| 1173 | `` |
| 1174 | `                  {roadmap.practical_exercises.length &gt; 0 && (` |
| 1175 | `                    &lt;ReportCard className="p-5"&gt;` |
| 1176 | `                      &lt;div className="flex items-center gap-2"&gt;` |
| 1177 | `                        &lt;Code2 className="h-4 w-4 text-[#15966A]" /&gt;` |
| 1178 | `                        &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1179 | `                          Practical exercises` |
| 1180 | `                        &lt;/h3&gt;` |
| 1181 | `                      &lt;/div&gt;` |
| 1182 | `                      &lt;div className="mt-4 space-y-3"&gt;` |
| 1183 | `                        {roadmap.practical_exercises.map((exercise, index) =&gt; (` |
| 1184 | `                          &lt;div` |
| 1185 | `                            key={`${exercise.title}-${index}`}` |
| 1186 | `                            className="rounded-xl border border-[#ECEAE2] bg-[#FBFAF6] p-3"` |
| 1187 | `                          &gt;` |
| 1188 | `                            &lt;p className="text-sm font-semibold text-[#142235]"&gt;` |
| 1189 | `                              {exercise.title}` |
| 1190 | `                            &lt;/p&gt;` |
| 1191 | `                            &lt;p className="mt-1 text-sm leading-6 text-[#5D665F]"&gt;` |
| 1192 | `                              {exercise.instructions}` |
| 1193 | `                            &lt;/p&gt;` |
| 1194 | `                            {exercise.success_criteria && (` |
| 1195 | `                              &lt;p className="mt-2 text-xs leading-5 text-[#6B726B]"&gt;` |
| 1196 | `                                &lt;span className="font-semibold text-[#3F4A43]"&gt;` |
| 1197 | `                                  Success criteria:` |
| 1198 | `                                &lt;/span&gt;{' '}` |
| 1199 | `                                {exercise.success_criteria}` |
| 1200 | `                              &lt;/p&gt;` |
| 1201 | `                            )}` |
| 1202 | `                          &lt;/div&gt;` |
| 1203 | `                        ))}` |
| 1204 | `                      &lt;/div&gt;` |
| 1205 | `                    &lt;/ReportCard&gt;` |
| 1206 | `                  )}` |
| 1207 | `                &lt;/div&gt;` |
| 1208 | `              )}` |
| 1209 | `` |
| 1210 | `              {roadmap.daily_plan.length &gt; 0 && (` |
| 1211 | `                &lt;div&gt;` |
| 1212 | `                  &lt;h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#7A8178]"&gt;` |
| 1213 | `                    Five-day practice plan` |
| 1214 | `                  &lt;/h3&gt;` |
| 1215 | `                  &lt;div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-5 xl:gap-2"&gt;` |
| 1216 | `                    {roadmap.daily_plan.map((day) =&gt; (` |
| 1217 | `                      &lt;ReportCard` |
| 1218 | `                        key={day.day}` |
| 1219 | `                        className="flex h-full flex-col p-4"` |
| 1220 | `                      &gt;` |
| 1221 | `                        &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#15966A]"&gt;` |
| 1222 | `                          Day {day.day}` |
| 1223 | `                        &lt;/p&gt;` |
| 1224 | `                        &lt;h4 className="mt-2 text-sm font-semibold leading-6 text-[#142235]"&gt;` |
| 1225 | `                          {day.focus}` |
| 1226 | `                        &lt;/h4&gt;` |
| 1227 | `                        &lt;div className="mt-3 flex-1"&gt;` |
| 1228 | `                          &lt;BulletList items={day.activities} /&gt;` |
| 1229 | `                        &lt;/div&gt;` |
| 1230 | `                        &lt;p className="mt-3 border-t border-[#ECEAE2] pt-3 text-xs leading-5 text-[#6B726B]"&gt;` |
| 1231 | `                          {day.outcome}` |
| 1232 | `                        &lt;/p&gt;` |
| 1233 | `                      &lt;/ReportCard&gt;` |
| 1234 | `                    ))}` |
| 1235 | `                  &lt;/div&gt;` |
| 1236 | `                &lt;/div&gt;` |
| 1237 | `              )}` |
| 1238 | `` |
| 1239 | `              &lt;div className="grid gap-4 xl:grid-cols-2"&gt;` |
| 1240 | `                {roadmap.revision_questions.length &gt; 0 && (` |
| 1241 | `                  &lt;ReportCard className="p-5"&gt;` |
| 1242 | `                    &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1243 | `                      Revision questions` |
| 1244 | `                    &lt;/h3&gt;` |
| 1245 | `                    &lt;ol className="mt-3 space-y-2"&gt;` |
| 1246 | `                      {roadmap.revision_questions.map((question, index) =&gt; (` |
| 1247 | `                        &lt;li` |
| 1248 | `                          key={`${question}-${index}`}` |
| 1249 | `                          className="flex items-start gap-3 text-sm leading-6 text-[#3F4A43]"` |
| 1250 | `                        &gt;` |
| 1251 | `                          &lt;span className="mt-0.5 font-mono text-[10px] text-[#15966A]"&gt;` |
| 1252 | `                            {String(index + 1).padStart(2, '0')}` |
| 1253 | `                          &lt;/span&gt;` |
| 1254 | `                          {question}` |
| 1255 | `                        &lt;/li&gt;` |
| 1256 | `                      ))}` |
| 1257 | `                    &lt;/ol&gt;` |
| 1258 | `                  &lt;/ReportCard&gt;` |
| 1259 | `                )}` |
| 1260 | `` |
| 1261 | `                &lt;ReportCard className="border-[#C7D1DC] bg-[#F1F5F8] p-5"&gt;` |
| 1262 | `                  &lt;div className="flex items-center gap-2"&gt;` |
| 1263 | `                    &lt;Clock3 className="h-4 w-4 text-[#273D55]" /&gt;` |
| 1264 | `                    &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1265 | `                      Next mock interview` |
| 1266 | `                    &lt;/h3&gt;` |
| 1267 | `                  &lt;/div&gt;` |
| 1268 | `                  &lt;p className="mt-3 text-sm leading-6 text-[#3F4A43]"&gt;` |
| 1269 | `                    {roadmap.next_mock_interview.focus}` |
| 1270 | `                  &lt;/p&gt;` |
| 1271 | `                  &lt;div className="mt-3 flex flex-wrap gap-2"&gt;` |
| 1272 | `                    &lt;Pill tone="navy"&gt;` |
| 1273 | `                      {roadmap.next_mock_interview.format}` |
| 1274 | `                    &lt;/Pill&gt;` |
| 1275 | `                    &lt;Pill tone="slate"&gt;` |
| 1276 | `                      {roadmap.next_mock_interview.duration_minutes} minutes` |
| 1277 | `                    &lt;/Pill&gt;` |
| 1278 | `                  &lt;/div&gt;` |
| 1279 | `                  {roadmap.next_mock_interview.topics.length &gt; 0 && (` |
| 1280 | `                    &lt;div className="mt-4"&gt;` |
| 1281 | `                      &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 1282 | `                        Topics` |
| 1283 | `                      &lt;/p&gt;` |
| 1284 | `                      &lt;p className="mt-1 text-sm leading-6 text-[#3F4A43]"&gt;` |
| 1285 | `                        {roadmap.next_mock_interview.topics.join(' · ')}` |
| 1286 | `                      &lt;/p&gt;` |
| 1287 | `                    &lt;/div&gt;` |
| 1288 | `                  )}` |
| 1289 | `                  {roadmap.next_mock_interview.success_criteria.length &gt; 0 && (` |
| 1290 | `                    &lt;div className="mt-4"&gt;` |
| 1291 | `                      &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7A8178]"&gt;` |
| 1292 | `                        Success criteria` |
| 1293 | `                      &lt;/p&gt;` |
| 1294 | `                      &lt;BulletList` |
| 1295 | `                        items={roadmap.next_mock_interview.success_criteria}` |
| 1296 | `                        className="mt-2"` |
| 1297 | `                      /&gt;` |
| 1298 | `                    &lt;/div&gt;` |
| 1299 | `                  )}` |
| 1300 | `                &lt;/ReportCard&gt;` |
| 1301 | `              &lt;/div&gt;` |
| 1302 | `            &lt;/ReportSection&gt;` |
| 1303 | `` |
| 1304 | `            &lt;ReportSection` |
| 1305 | `              id="verdict"` |
| 1306 | `              letter="I"` |
| 1307 | `              title="Final Interviewer Verdict"` |
| 1308 | `              description="A practice assessment drawn from the evidence in this interview. It is not a hiring decision and does not predict employment outcomes."` |
| 1309 | `            &gt;` |
| 1310 | `              &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 1311 | `                &lt;div className="flex items-start gap-3"&gt;` |
| 1312 | `                  &lt;ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#15966A]" /&gt;` |
| 1313 | `                  &lt;div&gt;` |
| 1314 | `                    &lt;h3 className="text-base font-semibold text-[#142235]"&gt;` |
| 1315 | `                      Candidate profile` |
| 1316 | `                    &lt;/h3&gt;` |
| 1317 | `                    &lt;p className="mt-2 text-sm leading-7 text-[#3F4A43]"&gt;` |
| 1318 | `                      {report.interviewer_verdict.candidate_profile}` |
| 1319 | `                    &lt;/p&gt;` |
| 1320 | `                  &lt;/div&gt;` |
| 1321 | `                &lt;/div&gt;` |
| 1322 | `              &lt;/ReportCard&gt;` |
| 1323 | `` |
| 1324 | `              &lt;div className="grid gap-4 md:grid-cols-2"&gt;` |
| 1325 | `                &lt;ReportCard className="p-5"&gt;` |
| 1326 | `                  &lt;Pill tone="navy"&gt;Technical readiness&lt;/Pill&gt;` |
| 1327 | `                  &lt;p className="mt-3 text-sm leading-7 text-[#3F4A43]"&gt;` |
| 1328 | `                    {report.interviewer_verdict.technical_readiness}` |
| 1329 | `                  &lt;/p&gt;` |
| 1330 | `                &lt;/ReportCard&gt;` |
| 1331 | `                &lt;ReportCard className="p-5"&gt;` |
| 1332 | `                  &lt;Pill tone="navy"&gt;Communication readiness&lt;/Pill&gt;` |
| 1333 | `                  &lt;p className="mt-3 text-sm leading-7 text-[#3F4A43]"&gt;` |
| 1334 | `                    {report.interviewer_verdict.communication_readiness}` |
| 1335 | `                  &lt;/p&gt;` |
| 1336 | `                &lt;/ReportCard&gt;` |
| 1337 | `              &lt;/div&gt;` |
| 1338 | `` |
| 1339 | `              &lt;div className="grid gap-4 md:grid-cols-2"&gt;` |
| 1340 | `                &lt;ReportCard className="p-5"&gt;` |
| 1341 | `                  &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1342 | `                    Strongest qualities` |
| 1343 | `                  &lt;/h3&gt;` |
| 1344 | `                  &lt;BulletList` |
| 1345 | `                    items={report.interviewer_verdict.strongest_qualities}` |
| 1346 | `                    tone="positive"` |
| 1347 | `                    emptyLabel="No strongest quality was supported by the evidence."` |
| 1348 | `                    className="mt-3"` |
| 1349 | `                  /&gt;` |
| 1350 | `                &lt;/ReportCard&gt;` |
| 1351 | `                &lt;ReportCard className="p-5"&gt;` |
| 1352 | `                  &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1353 | `                    Biggest limitations` |
| 1354 | `                  &lt;/h3&gt;` |
| 1355 | `                  &lt;BulletList` |
| 1356 | `                    items={report.interviewer_verdict.biggest_limitations}` |
| 1357 | `                    tone="negative"` |
| 1358 | `                    emptyLabel="No major limitation was supported by the evidence."` |
| 1359 | `                    className="mt-3"` |
| 1360 | `                  /&gt;` |
| 1361 | `                &lt;/ReportCard&gt;` |
| 1362 | `              &lt;/div&gt;` |
| 1363 | `` |
| 1364 | `              &lt;ReportCard className="p-5 sm:p-6"&gt;` |
| 1365 | `                &lt;h3 className="text-sm font-semibold text-[#142235]"&gt;` |
| 1366 | `                  Recommended next steps` |
| 1367 | `                &lt;/h3&gt;` |
| 1368 | `                &lt;ol className="mt-3 space-y-3"&gt;` |
| 1369 | `                  {report.interviewer_verdict.recommended_next_steps.map(` |
| 1370 | `                    (step, index) =&gt; (` |
| 1371 | `                      &lt;li` |
| 1372 | `                        key={`${step}-${index}`}` |
| 1373 | `                        className="flex items-start gap-3 text-sm leading-6 text-[#3F4A43]"` |
| 1374 | `                      &gt;` |
| 1375 | `                        &lt;span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#142235] text-[10px] font-semibold text-white"&gt;` |
| 1376 | `                          {index + 1}` |
| 1377 | `                        &lt;/span&gt;` |
| 1378 | `                        {step}` |
| 1379 | `                      &lt;/li&gt;` |
| 1380 | `                    )` |
| 1381 | `                  )}` |
| 1382 | `                &lt;/ol&gt;` |
| 1383 | `              &lt;/ReportCard&gt;` |
| 1384 | `` |
| 1385 | `              &lt;div className="rounded-2xl border border-[#D9DDD6] bg-[#F3F4F0] p-5 text-xs leading-6 text-[#5D665F]"&gt;` |
| 1386 | `                {report.interviewer_verdict.limitations_note}` |
| 1387 | `              &lt;/div&gt;` |
| 1388 | `            &lt;/ReportSection&gt;` |
| 1389 | `` |
| 1390 | `            &lt;TranscriptAppendix transcript={transcript} /&gt;` |
| 1391 | `` |
| 1392 | `            &lt;footer className="report-section border-t border-[#DEDCD3] pt-6"&gt;` |
| 1393 | `              &lt;div className="flex flex-wrap items-start justify-between gap-4"&gt;` |
| 1394 | `                &lt;div&gt;` |
| 1395 | `                  &lt;p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8178]"&gt;` |
| 1396 | `                    Report generation` |
| 1397 | `                  &lt;/p&gt;` |
| 1398 | `                  &lt;p className="mt-1 text-xs leading-5 text-[#5D665F]"&gt;` |
| 1399 | `                    {formatReportDateTime(report.generation.generated_at)} ·{' '}` |
| 1400 | `                    {report.generation.model} ·{' '}` |
| 1401 | `                    {report.generation.duration_seconds}s ·{' '}` |
| 1402 | `                    {report.generation.llm_calls} analysis call` |
| 1403 | `                    {report.generation.llm_calls === 1 ? '' : 's'}` |
| 1404 | `                  &lt;/p&gt;` |
| 1405 | `                  &lt;p className="mt-1 text-xs leading-5 text-[#7A8178]"&gt;` |
| 1406 | `                    {report.generation.evidence_coverage}` |
| 1407 | `                  &lt;/p&gt;` |
| 1408 | `                &lt;/div&gt;` |
| 1409 | `                &lt;Pill tone="slate"&gt;Schema {report.schema_version}&lt;/Pill&gt;` |
| 1410 | `              &lt;/div&gt;` |
| 1411 | `` |
| 1412 | `              {report.generation.warnings.length &gt; 0 && (` |
| 1413 | `                &lt;div className="mt-4 rounded-xl border border-[#EAD9B5] bg-[#FBF3E2] p-4"&gt;` |
| 1414 | `                  &lt;p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5A00]"&gt;` |
| 1415 | `                    Analysis notes` |
| 1416 | `                  &lt;/p&gt;` |
| 1417 | `                  &lt;ul className="mt-2 space-y-1.5"&gt;` |
| 1418 | `                    {report.generation.warnings.map((warning, index) =&gt; (` |
| 1419 | `                      &lt;li` |
| 1420 | `                        key={`${warning}-${index}`}` |
| 1421 | `                        className="flex items-start gap-2 text-xs leading-5 text-[#6B623F]"` |
| 1422 | `                      &gt;` |
| 1423 | `                        &lt;span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B7791F]" /&gt;` |
| 1424 | `                        {warning}` |
| 1425 | `                      &lt;/li&gt;` |
| 1426 | `                    ))}` |
| 1427 | `                  &lt;/ul&gt;` |
| 1428 | `                &lt;/div&gt;` |
| 1429 | `              )}` |
| 1430 | `            &lt;/footer&gt;` |
| 1431 | `          &lt;/main&gt;` |
| 1432 | `        &lt;/div&gt;` |
| 1433 | `      &lt;/div&gt;` |
| 1434 | `    &lt;/div&gt;` |
| 1435 | `  );` |
| 1436 | `}` |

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
