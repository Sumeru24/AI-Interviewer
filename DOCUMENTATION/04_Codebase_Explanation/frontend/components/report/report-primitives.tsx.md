# File: `frontend/components/report/report-primitives.tsx`

## 1. File Path

- Repository path: `frontend/components/report/report-primitives.tsx`
- Source file line count: 398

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
| 64 | Function/export | `pillToneForBand` |
| 68 | Function/export | `pillToneForStatus` |
| 72 | Function/export | `Pill` |
| 94 | Function/export | `ScoreMark` |
| 150 | Function/export | `EvidenceList` |
| 187 | Function/export | `MetricCard` |
| 222 | Function/export | `BulletList` |
| 278 | Function/export | `ReportCard` |
| 297 | Function/export | `FieldBlock` |
| 316 | Function/export | `ReportSection` |
| 356 | Function/export | `EmptyState` |
| 376 | Function/export | `formatReportDate` |
| 387 | Function/export | `formatReportDateTime` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import type { ReactNode } from 'react';` |
| 4 | `import {` |
| 5 | `  CheckCircle2,` |
| 6 | `  MinusCircle,` |
| 7 | `  XCircle,` |
| 8 | `} from 'lucide-react';` |
| 9 | `import { cn } from '@/lib/utils';` |
| 10 | `import type {` |
| 11 | `  EvidenceCitation,` |
| 12 | `  MetricResult,` |
| 13 | `  ReportScore,` |
| 14 | `  ScoreBand,` |
| 15 | `} from '@/lib/api/interviews';` |
| 16 | `` |
| 17 | `export type ReportTone =` |
| 18 | `  \| 'emerald'` |
| 19 | `  \| 'amber'` |
| 20 | `  \| 'red'` |
| 21 | `  \| 'slate'` |
| 22 | `  \| 'navy'` |
| 23 | `  \| 'sand';` |
| 24 | `` |
| 25 | `const TONE_CLASSES: Record&lt;ReportTone, string&gt; = {` |
| 26 | `  emerald:` |
| 27 | `    'border-[#B9DCCB] bg-[#EDF7F2] text-[#0E6B4B]',` |
| 28 | `  amber:` |
| 29 | `    'border-[#EAD9B5] bg-[#FBF3E2] text-[#8A5A00]',` |
| 30 | `  red:` |
| 31 | `    'border-[#EBCFCC] bg-[#FBEDEC] text-[#9B3732]',` |
| 32 | `  slate:` |
| 33 | `    'border-[#D9DDD6] bg-[#F3F4F0] text-[#5D665F]',` |
| 34 | `  navy:` |
| 35 | `    'border-[#C7D1DC] bg-[#EDF1F5] text-[#273D55]',` |
| 36 | `  sand:` |
| 37 | `    'border-[#E4E0D2] bg-[#FAF7ED] text-[#6B623F]',` |
| 38 | `};` |
| 39 | `` |
| 40 | `const BAND_TONE: Record&lt;ScoreBand, ReportTone&gt; = {` |
| 41 | `  Exceptional: 'emerald',` |
| 42 | `  Strong: 'emerald',` |
| 43 | `  Competent: 'navy',` |
| 44 | `  Developing: 'amber',` |
| 45 | `  'Needs focused practice': 'red',` |
| 46 | `  'Insufficient evidence': 'slate',` |
| 47 | `};` |
| 48 | `` |
| 49 | `const STATUS_TONE: Record&lt;string, ReportTone&gt; = {` |
| 50 | `  correct: 'emerald',` |
| 51 | `  evaluated: 'emerald',` |
| 52 | `  complete: 'emerald',` |
| 53 | `  partially_correct: 'amber',` |
| 54 | `  open_ended: 'navy',` |
| 55 | `  limited: 'amber',` |
| 56 | `  incorrect: 'red',` |
| 57 | `  no_answer: 'red',` |
| 58 | `  not_evaluated: 'slate',` |
| 59 | `  insufficient_evidence: 'slate',` |
| 60 | `  not_available: 'slate',` |
| 61 | `  unavailable: 'slate',` |
| 62 | `};` |
| 63 | `` |
| 64 | `export function pillToneForBand(band: ScoreBand): ReportTone {` |
| 65 | `  return BAND_TONE[band] ?? 'slate';` |
| 66 | `}` |
| 67 | `` |
| 68 | `export function pillToneForStatus(status: string): ReportTone {` |
| 69 | `  return STATUS_TONE[status] ?? 'slate';` |
| 70 | `}` |
| 71 | `` |
| 72 | `export function Pill({` |
| 73 | `  tone = 'slate',` |
| 74 | `  className,` |
| 75 | `  children,` |
| 76 | `}: {` |
| 77 | `  tone?: ReportTone;` |
| 78 | `  className?: string;` |
| 79 | `  children: ReactNode;` |
| 80 | `}) {` |
| 81 | `  return (` |
| 82 | `    &lt;span` |
| 83 | `      className={cn(` |
| 84 | `        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.09em]',` |
| 85 | `        TONE_CLASSES[tone],` |
| 86 | `        className` |
| 87 | `      )}` |
| 88 | `    &gt;` |
| 89 | `      {children}` |
| 90 | `    &lt;/span&gt;` |
| 91 | `  );` |
| 92 | `}` |
| 93 | `` |
| 94 | `export function ScoreMark({` |
| 95 | `  score,` |
| 96 | `  size = 'md',` |
| 97 | `  label,` |
| 98 | `}: {` |
| 99 | `  score: ReportScore;` |
| 100 | `  size?: 'sm' \| 'md' \| 'xl';` |
| 101 | `  label?: string;` |
| 102 | `}) {` |
| 103 | `  const value = score.value;` |
| 104 | `  const tone = pillToneForBand(score.classification);` |
| 105 | `  const valueClass =` |
| 106 | `    tone === 'emerald'` |
| 107 | `      ? 'text-[#0E6B4B]'` |
| 108 | `      : tone === 'amber'` |
| 109 | `        ? 'text-[#8A5A00]'` |
| 110 | `        : tone === 'red'` |
| 111 | `          ? 'text-[#9B3732]'` |
| 112 | `          : tone === 'navy'` |
| 113 | `            ? 'text-[#273D55]'` |
| 114 | `            : 'text-[#7A8178]';` |
| 115 | `  const sizes = {` |
| 116 | `    sm: 'text-2xl',` |
| 117 | `    md: 'text-4xl',` |
| 118 | `    xl: 'text-6xl sm:text-7xl',` |
| 119 | `  };` |
| 120 | `` |
| 121 | `  return (` |
| 122 | `    &lt;div&gt;` |
| 123 | `      &lt;div className={cn('flex items-baseline gap-1.5', valueClass)}&gt;` |
| 124 | `        &lt;span` |
| 125 | `          className={cn(` |
| 126 | `            'font-semibold leading-none tracking-[-0.06em] tabular-nums',` |
| 127 | `            sizes[size]` |
| 128 | `          )}` |
| 129 | `        &gt;` |
| 130 | `          {value ?? '—'}` |
| 131 | `        &lt;/span&gt;` |
| 132 | `        {value !== null ? (` |
| 133 | `          &lt;span className="text-sm font-medium text-[#7A8178]"&gt;/100&lt;/span&gt;` |
| 134 | `        ) : (` |
| 135 | `          &lt;span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7A8178]"&gt;` |
| 136 | `            Not scored` |
| 137 | `          &lt;/span&gt;` |
| 138 | `        )}` |
| 139 | `      &lt;/div&gt;` |
| 140 | `      &lt;div className="mt-2 flex flex-wrap items-center gap-2"&gt;` |
| 141 | `        &lt;Pill tone={tone}&gt;{score.classification}&lt;/Pill&gt;` |
| 142 | `        {label && (` |
| 143 | `          &lt;span className="text-xs font-medium text-[#7A8178]"&gt;{label}&lt;/span&gt;` |
| 144 | `        )}` |
| 145 | `      &lt;/div&gt;` |
| 146 | `    &lt;/div&gt;` |
| 147 | `  );` |
| 148 | `}` |
| 149 | `` |
| 150 | `export function EvidenceList({` |
| 151 | `  evidence,` |
| 152 | `  emptyLabel,` |
| 153 | `  maxItems = 4,` |
| 154 | `}: {` |
| 155 | `  evidence: EvidenceCitation[];` |
| 156 | `  emptyLabel?: string;` |
| 157 | `  maxItems?: number;` |
| 158 | `}) {` |
| 159 | `  if (!evidence.length) {` |
| 160 | `    return emptyLabel ? (` |
| 161 | `      &lt;p className="text-sm leading-6 text-[#7A8178]"&gt;{emptyLabel}&lt;/p&gt;` |
| 162 | `    ) : null;` |
| 163 | `  }` |
| 164 | `` |
| 165 | `  return (` |
| 166 | `    &lt;div className="space-y-2.5"&gt;` |
| 167 | `      {evidence.slice(0, maxItems).map((citation, index) =&gt; (` |
| 168 | `        &lt;blockquote` |
| 169 | `          key={`${citation.quote}-${index}`}` |
| 170 | `          className="rounded-r-xl border-l-2 border-[#15966A]/45 bg-[#F6F8F5] px-3 py-2.5 text-sm leading-6 text-[#3F4A43]"` |
| 171 | `        &gt;` |
| 172 | `          &lt;span className="whitespace-pre-wrap"&gt;` |
| 173 | `            &ldquo;{citation.quote}&rdquo;` |
| 174 | `          &lt;/span&gt;` |
| 175 | `          &lt;span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.13em] text-[#7A8178]"&gt;` |
| 176 | `            {citation.source.replaceAll('_', ' ')}` |
| 177 | `            {citation.question_number` |
| 178 | `              ? ` · Question ${citation.question_number}`` |
| 179 | `              : ''}` |
| 180 | `          &lt;/span&gt;` |
| 181 | `        &lt;/blockquote&gt;` |
| 182 | `      ))}` |
| 183 | `    &lt;/div&gt;` |
| 184 | `  );` |
| 185 | `}` |
| 186 | `` |
| 187 | `export function MetricCard({` |
| 188 | `  label,` |
| 189 | `  metric,` |
| 190 | `}: {` |
| 191 | `  label: string;` |
| 192 | `  metric: MetricResult;` |
| 193 | `}) {` |
| 194 | `  const tone = pillToneForStatus(metric.status);` |
| 195 | `  return (` |
| 196 | `    &lt;ReportCard className="flex h-full flex-col p-5"&gt;` |
| 197 | `      &lt;div className="flex flex-wrap items-start justify-between gap-2"&gt;` |
| 198 | `        &lt;h3 className="text-base font-semibold tracking-[-0.01em] text-[#142235]"&gt;` |
| 199 | `          {label}` |
| 200 | `        &lt;/h3&gt;` |
| 201 | `        &lt;Pill tone={tone}&gt;` |
| 202 | `          {metric.status.replaceAll('_', ' ')}` |
| 203 | `        &lt;/Pill&gt;` |
| 204 | `      &lt;/div&gt;` |
| 205 | `      &lt;p className="mt-3 flex-1 text-sm leading-6 text-[#4B564F]"&gt;` |
| 206 | `        {metric.assessment}` |
| 207 | `      &lt;/p&gt;` |
| 208 | `      {metric.details && (` |
| 209 | `        &lt;p className="mt-3 rounded-lg bg-[#F8F8F5] px-3 py-2 text-xs leading-5 text-[#6B726B]"&gt;` |
| 210 | `          {metric.details}` |
| 211 | `        &lt;/p&gt;` |
| 212 | `      )}` |
| 213 | `      {metric.evidence.length &gt; 0 && (` |
| 214 | `        &lt;div className="mt-4 border-t border-[#ECEAE2] pt-3"&gt;` |
| 215 | `          &lt;EvidenceList evidence={metric.evidence} maxItems={2} /&gt;` |
| 216 | `        &lt;/div&gt;` |
| 217 | `      )}` |
| 218 | `    &lt;/ReportCard&gt;` |
| 219 | `  );` |
| 220 | `}` |
| 221 | `` |
| 222 | `export function BulletList({` |
| 223 | `  items,` |
| 224 | `  tone = 'neutral',` |
| 225 | `  emptyLabel,` |
| 226 | `  className,` |
| 227 | `}: {` |
| 228 | `  items: string[];` |
| 229 | `  tone?: 'positive' \| 'negative' \| 'missing' \| 'neutral';` |
| 230 | `  emptyLabel?: string;` |
| 231 | `  className?: string;` |
| 232 | `}) {` |
| 233 | `  if (!items.length) {` |
| 234 | `    return emptyLabel ? (` |
| 235 | `      &lt;p className={cn('text-sm leading-6 text-[#7A8178]', className)}&gt;` |
| 236 | `        {emptyLabel}` |
| 237 | `      &lt;/p&gt;` |
| 238 | `    ) : null;` |
| 239 | `  }` |
| 240 | `` |
| 241 | `  const Icon =` |
| 242 | `    tone === 'positive'` |
| 243 | `      ? CheckCircle2` |
| 244 | `      : tone === 'negative'` |
| 245 | `        ? XCircle` |
| 246 | `        : tone === 'missing'` |
| 247 | `          ? MinusCircle` |
| 248 | `          : null;` |
| 249 | `` |
| 250 | `  const iconClass =` |
| 251 | `    tone === 'positive'` |
| 252 | `      ? 'text-[#15966A]'` |
| 253 | `      : tone === 'negative'` |
| 254 | `        ? 'text-[#A33A35]'` |
| 255 | `        : tone === 'missing'` |
| 256 | `          ? 'text-[#B7791F]'` |
| 257 | `          : 'text-[#8A9189]';` |
| 258 | `` |
| 259 | `  return (` |
| 260 | `    &lt;ul className={cn('space-y-2', className)}&gt;` |
| 261 | `      {items.map((item, index) =&gt; (` |
| 262 | `        &lt;li` |
| 263 | `          key={`${item}-${index}`}` |
| 264 | `          className="flex items-start gap-2 text-sm leading-6 text-[#3F4A43]"` |
| 265 | `        &gt;` |
| 266 | `          {Icon ? (` |
| 267 | `            &lt;Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconClass)} /&gt;` |
| 268 | `          ) : (` |
| 269 | `            &lt;span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#15966A]" /&gt;` |
| 270 | `          )}` |
| 271 | `          &lt;span&gt;{item}&lt;/span&gt;` |
| 272 | `        &lt;/li&gt;` |
| 273 | `      ))}` |
| 274 | `    &lt;/ul&gt;` |
| 275 | `  );` |
| 276 | `}` |
| 277 | `` |
| 278 | `export function ReportCard({` |
| 279 | `  className,` |
| 280 | `  children,` |
| 281 | `}: {` |
| 282 | `  className?: string;` |
| 283 | `  children: ReactNode;` |
| 284 | `}) {` |
| 285 | `  return (` |
| 286 | `    &lt;div` |
| 287 | `      className={cn(` |
| 288 | `        'report-card rounded-2xl border border-[#DEDCD3] bg-white',` |
| 289 | `        className` |
| 290 | `      )}` |
| 291 | `    &gt;` |
| 292 | `      {children}` |
| 293 | `    &lt;/div&gt;` |
| 294 | `  );` |
| 295 | `}` |
| 296 | `` |
| 297 | `export function FieldBlock({` |
| 298 | `  label,` |
| 299 | `  children,` |
| 300 | `  className,` |
| 301 | `}: {` |
| 302 | `  label: string;` |
| 303 | `  children: ReactNode;` |
| 304 | `  className?: string;` |
| 305 | `}) {` |
| 306 | `  return (` |
| 307 | `    &lt;div className={className}&gt;` |
| 308 | `      &lt;h4 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7A8178]"&gt;` |
| 309 | `        {label}` |
| 310 | `      &lt;/h4&gt;` |
| 311 | `      &lt;div className="mt-2 text-sm leading-7 text-[#334039]"&gt;{children}&lt;/div&gt;` |
| 312 | `    &lt;/div&gt;` |
| 313 | `  );` |
| 314 | `}` |
| 315 | `` |
| 316 | `export function ReportSection({` |
| 317 | `  id,` |
| 318 | `  letter,` |
| 319 | `  title,` |
| 320 | `  description,` |
| 321 | `  children,` |
| 322 | `}: {` |
| 323 | `  id: string;` |
| 324 | `  letter: string;` |
| 325 | `  title: string;` |
| 326 | `  description?: string;` |
| 327 | `  children: ReactNode;` |
| 328 | `}) {` |
| 329 | `  return (` |
| 330 | `    &lt;section id={id} className="report-section scroll-mt-8"&gt;` |
| 331 | `      &lt;div className="mb-6 border-b border-[#DEDCD3] pb-5"&gt;` |
| 332 | `        &lt;div className="flex items-start gap-4"&gt;` |
| 333 | `          &lt;span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#142235]/15 bg-white font-mono text-sm font-semibold text-[#15966A]"&gt;` |
| 334 | `            {letter}` |
| 335 | `          &lt;/span&gt;` |
| 336 | `          &lt;div className="min-w-0"&gt;` |
| 337 | `            &lt;p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7A8178]"&gt;` |
| 338 | `              Section {letter}` |
| 339 | `            &lt;/p&gt;` |
| 340 | `            &lt;h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#142235] sm:text-3xl"&gt;` |
| 341 | `              {title}` |
| 342 | `            &lt;/h2&gt;` |
| 343 | `            {description && (` |
| 344 | `              &lt;p className="mt-2 max-w-3xl text-sm leading-6 text-[#5D665F]"&gt;` |
| 345 | `                {description}` |
| 346 | `              &lt;/p&gt;` |
| 347 | `            )}` |
| 348 | `          &lt;/div&gt;` |
| 349 | `        &lt;/div&gt;` |
| 350 | `      &lt;/div&gt;` |
| 351 | `      &lt;div className="space-y-5"&gt;{children}&lt;/div&gt;` |
| 352 | `    &lt;/section&gt;` |
| 353 | `  );` |
| 354 | `}` |
| 355 | `` |
| 356 | `export function EmptyState({` |
| 357 | `  title,` |
| 358 | `  message,` |
| 359 | `  children,` |
| 360 | `}: {` |
| 361 | `  title: string;` |
| 362 | `  message: string;` |
| 363 | `  children?: ReactNode;` |
| 364 | `}) {` |
| 365 | `  return (` |
| 366 | `    &lt;div className="rounded-2xl border border-dashed border-[#D8D6CC] bg-[#FBFAF6] p-6"&gt;` |
| 367 | `      &lt;h3 className="text-base font-semibold text-[#142235]"&gt;{title}&lt;/h3&gt;` |
| 368 | `      &lt;p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#5D665F]"&gt;` |
| 369 | `        {message}` |
| 370 | `      &lt;/p&gt;` |
| 371 | `      {children && &lt;div className="mt-4"&gt;{children}&lt;/div&gt;}` |
| 372 | `    &lt;/div&gt;` |
| 373 | `  );` |
| 374 | `}` |
| 375 | `` |
| 376 | `export function formatReportDate(value?: string \| null): string {` |
| 377 | `  if (!value) return 'Not recorded';` |
| 378 | `  const date = new Date(value);` |
| 379 | `  if (Number.isNaN(date.getTime())) return value;` |
| 380 | `  return date.toLocaleDateString('en-US', {` |
| 381 | `    month: 'long',` |
| 382 | `    day: 'numeric',` |
| 383 | `    year: 'numeric',` |
| 384 | `  });` |
| 385 | `}` |
| 386 | `` |
| 387 | `export function formatReportDateTime(value?: string \| null): string {` |
| 388 | `  if (!value) return 'Not recorded';` |
| 389 | `  const date = new Date(value);` |
| 390 | `  if (Number.isNaN(date.getTime())) return value;` |
| 391 | `  return date.toLocaleString('en-US', {` |
| 392 | `    month: 'short',` |
| 393 | `    day: 'numeric',` |
| 394 | `    year: 'numeric',` |
| 395 | `    hour: 'numeric',` |
| 396 | `    minute: '2-digit',` |
| 397 | `  });` |
| 398 | `}` |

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
