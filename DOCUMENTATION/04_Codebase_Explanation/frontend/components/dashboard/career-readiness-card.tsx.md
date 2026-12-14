# File: `frontend/components/dashboard/career-readiness-card.tsx`

## 1. File Path

- Repository path: `frontend/components/dashboard/career-readiness-card.tsx`
- Source file line count: 412

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import Link from 'next/link';` |
| 2 | `import { Alert, AlertDescription } from '@/components/ui/alert';` |
| 3 | `import { Badge } from '@/components/ui/badge';` |
| 4 | `import { Button } from '@/components/ui/button';` |
| 5 | `import { Skeleton } from '@/components/ui/skeleton';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 41 | Function/export | `ReportUnavailable` |
| 92 | Function/export | `ReadyAssessment` |
| 334 | Function/export | `CareerReadinessCard` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import Link from 'next/link';` |
| 4 | `import {` |
| 5 | `  ArrowRight,` |
| 6 | `  BookOpen,` |
| 7 | `  CheckCircle2,` |
| 8 | `  CircleAlert,` |
| 9 | `  Lightbulb,` |
| 10 | `  RefreshCw,` |
| 11 | `  Sparkles,` |
| 12 | `  Target,` |
| 13 | `} from 'lucide-react';` |
| 14 | `import { Alert, AlertDescription } from '@/components/ui/alert';` |
| 15 | `import { Badge } from '@/components/ui/badge';` |
| 16 | `import { Button } from '@/components/ui/button';` |
| 17 | `import {` |
| 18 | `  Card,` |
| 19 | `  CardContent,` |
| 20 | `  CardDescription,` |
| 21 | `  CardHeader,` |
| 22 | `  CardTitle,` |
| 23 | `} from '@/components/ui/card';` |
| 24 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 25 | `import type {` |
| 26 | `  Interview,` |
| 27 | `  InterviewIntelligenceReport,` |
| 28 | `  InterviewReportEnvelope,` |
| 29 | `} from '@/lib/api/interviews';` |
| 30 | `` |
| 31 | `interface CareerReadinessCardProps {` |
| 32 | `  interview?: Interview;` |
| 33 | `  report?: InterviewReportEnvelope;` |
| 34 | `  isLoading: boolean;` |
| 35 | `  error: Error \| null;` |
| 36 | `  historyError: boolean;` |
| 37 | `  onRetry: () =&gt; void;` |
| 38 | `  onRetryHistory: () =&gt; void;` |
| 39 | `}` |
| 40 | `` |
| 41 | `function ReportUnavailable({` |
| 42 | `  interview,` |
| 43 | `  status,` |
| 44 | `  message,` |
| 45 | `}: {` |
| 46 | `  interview: Interview;` |
| 47 | `  status: InterviewReportEnvelope['status'];` |
| 48 | `  message?: string \| null;` |
| 49 | `}) {` |
| 50 | `  const isGenerating = status === 'generating';` |
| 51 | `  const isFailed = status === 'failed';` |
| 52 | `` |
| 53 | `  return (` |
| 54 | `    &lt;div className="rounded-2xl border border-border/80 bg-muted/35 p-5"&gt;` |
| 55 | `      &lt;div className="flex items-start gap-3"&gt;` |
| 56 | `        &lt;div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"&gt;` |
| 57 | `          {isGenerating ? (` |
| 58 | `            &lt;RefreshCw className="h-5 w-5 animate-spin" /&gt;` |
| 59 | `          ) : isFailed \|\| status === 'insufficient_data' ? (` |
| 60 | `            &lt;CircleAlert className="h-5 w-5" /&gt;` |
| 61 | `          ) : (` |
| 62 | `            &lt;Sparkles className="h-5 w-5" /&gt;` |
| 63 | `          )}` |
| 64 | `        &lt;/div&gt;` |
| 65 | `        &lt;div className="min-w-0 flex-1"&gt;` |
| 66 | `          &lt;p className="font-medium"&gt;` |
| 67 | `            {isGenerating` |
| 68 | `              ? 'Your assessment is being prepared'` |
| 69 | `              : isFailed` |
| 70 | `                ? 'Your latest assessment needs attention'` |
| 71 | `                : status === 'insufficient_data'` |
| 72 | `                  ? 'There isn’t enough interview evidence yet'` |
| 73 | `                  : 'Your AI assessment is not ready yet'}` |
| 74 | `          &lt;/p&gt;` |
| 75 | `          &lt;p className="mt-1 text-sm leading-6 text-muted-foreground"&gt;` |
| 76 | `            {message \|\|` |
| 77 | `              (isGenerating` |
| 78 | `                ? 'This card will update when the saved report is ready.'` |
| 79 | `                : 'Open your latest completed interview to review its feedback and report status.')}` |
| 80 | `          &lt;/p&gt;` |
| 81 | `          &lt;Button variant="link" className="mt-2 h-auto p-0" asChild&gt;` |
| 82 | `            &lt;Link href={`/dashboard/interviews/${interview.id}`}&gt;` |
| 83 | `              View latest interview &lt;ArrowRight className="h-4 w-4" /&gt;` |
| 84 | `            &lt;/Link&gt;` |
| 85 | `          &lt;/Button&gt;` |
| 86 | `        &lt;/div&gt;` |
| 87 | `      &lt;/div&gt;` |
| 88 | `    &lt;/div&gt;` |
| 89 | `  );` |
| 90 | `}` |
| 91 | `` |
| 92 | `function ReadyAssessment({` |
| 93 | `  interview,` |
| 94 | `  report,` |
| 95 | `}: {` |
| 96 | `  interview: Interview;` |
| 97 | `  report: InterviewIntelligenceReport;` |
| 98 | `}) {` |
| 99 | `  const summary = report.executive_summary;` |
| 100 | `  const verdict = report.interviewer_verdict;` |
| 101 | `  const priorities = report.learning_roadmap.top_priorities;` |
| 102 | `  const firstPriority = priorities[0];` |
| 103 | `  const skillGaps = [...report.competency_evaluations]` |
| 104 | `    .filter((item) =&gt; item.score.value !== null)` |
| 105 | `    .sort((a, b) =&gt; (a.score.value ?? 0) - (b.score.value ?? 0))` |
| 106 | `    .slice(0, 3);` |
| 107 | `  const weakestCompetency = [...report.competency_evaluations]` |
| 108 | `    .filter((item) =&gt; item.score.value !== null)` |
| 109 | `    .sort((a, b) =&gt; (a.score.value ?? 0) - (b.score.value ?? 0))[0];` |
| 110 | `  const repeatedMistakes = report.mistake_intelligence.mistakes` |
| 111 | `    .filter((mistake) =&gt; mistake.recurrence === 'repeated')` |
| 112 | `    .slice(0, 2);` |
| 113 | `  const answerIssues = report.question_analyses` |
| 114 | `    .filter((answer) =&gt; answer.answer_status === 'incorrect' \|\| answer.answer_status === 'partially_correct')` |
| 115 | `    .slice(0, 2);` |
| 116 | `  const studyTopics = report.learning_roadmap.concepts_to_study.slice(0, 3);` |
| 117 | `  const dayOne = report.learning_roadmap.daily_plan[0];` |
| 118 | `  const nextMock = report.learning_roadmap.next_mock_interview;` |
| 119 | `  const targetRole = report.candidate.target_role \|\| interview.title;` |
| 120 | `  const strengths = summary.strengths.slice(0, 2);` |
| 121 | `` |
| 122 | `  return (` |
| 123 | `    &lt;div className="grid gap-4 lg:grid-cols-[.85fr_1.15fr]"&gt;` |
| 124 | `      &lt;div className="rounded-2xl border border-primary/10 bg-primary/[.045] p-5"&gt;` |
| 125 | `        &lt;div className="flex flex-wrap items-start justify-between gap-3"&gt;` |
| 126 | `          &lt;div&gt;` |
| 127 | `            &lt;p className="text-xs font-semibold uppercase tracking-[.15em] text-primary"&gt;` |
| 128 | `              Latest completed round` |
| 129 | `            &lt;/p&gt;` |
| 130 | `            &lt;h3 className="mt-2 text-lg font-semibold tracking-tight"&gt;{targetRole}&lt;/h3&gt;` |
| 131 | `            &lt;p className="mt-1 text-sm text-muted-foreground"&gt;{interview.title}&lt;/p&gt;` |
| 132 | `          &lt;/div&gt;` |
| 133 | `          &lt;Badge variant="outline" className="border-primary/20 bg-background text-primary"&gt;` |
| 134 | `            {summary.score_classification}` |
| 135 | `          &lt;/Badge&gt;` |
| 136 | `        &lt;/div&gt;` |
| 137 | `` |
| 138 | `        &lt;div className="mt-6 flex items-end gap-2"&gt;` |
| 139 | `          &lt;span className="text-4xl font-semibold leading-none tracking-tight tabular-nums"&gt;` |
| 140 | `            {summary.overall_score ?? '—'}` |
| 141 | `          &lt;/span&gt;` |
| 142 | `          {summary.overall_score !== null && (` |
| 143 | `            &lt;span className="pb-1 text-sm text-muted-foreground"&gt;/ 100&lt;/span&gt;` |
| 144 | `          )}` |
| 145 | `          &lt;span className="pb-1 text-xs text-muted-foreground"&gt;session score&lt;/span&gt;` |
| 146 | `        &lt;/div&gt;` |
| 147 | `        &lt;p className="mt-3 text-sm leading-6 text-muted-foreground"&gt;` |
| 148 | `          {summary.score_interpretation}` |
| 149 | `        &lt;/p&gt;` |
| 150 | `` |
| 151 | `        &lt;div className="mt-5 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"&gt;` |
| 152 | `          &lt;div&gt;` |
| 153 | `            &lt;p className="text-xs font-medium text-muted-foreground"&gt;Technical readiness&lt;/p&gt;` |
| 154 | `            &lt;p className="mt-1 text-sm leading-5"&gt;{verdict.technical_readiness}&lt;/p&gt;` |
| 155 | `          &lt;/div&gt;` |
| 156 | `          &lt;div&gt;` |
| 157 | `            &lt;p className="text-xs font-medium text-muted-foreground"&gt;Communication readiness&lt;/p&gt;` |
| 158 | `            &lt;p className="mt-1 text-sm leading-5"&gt;{verdict.communication_readiness}&lt;/p&gt;` |
| 159 | `          &lt;/div&gt;` |
| 160 | `        &lt;/div&gt;` |
| 161 | `      &lt;/div&gt;` |
| 162 | `` |
| 163 | `      &lt;div className="grid gap-4 sm:grid-cols-2"&gt;` |
| 164 | `        &lt;div className="rounded-2xl border border-border/80 p-5"&gt;` |
| 165 | `          &lt;div className="flex items-center gap-2"&gt;` |
| 166 | `            &lt;CheckCircle2 className="h-4 w-4 text-primary" /&gt;` |
| 167 | `            &lt;h3 className="text-sm font-semibold"&gt;What’s working&lt;/h3&gt;` |
| 168 | `          &lt;/div&gt;` |
| 169 | `          {strengths.length &gt; 0 ? (` |
| 170 | `            &lt;ul className="mt-3 space-y-2"&gt;` |
| 171 | `              {strengths.map((strength, index) =&gt; (` |
| 172 | `                &lt;li key={`${strength}-${index}`} className="text-sm leading-5 text-muted-foreground"&gt;` |
| 173 | `                  {strength}` |
| 174 | `                &lt;/li&gt;` |
| 175 | `              ))}` |
| 176 | `            &lt;/ul&gt;` |
| 177 | `          ) : (` |
| 178 | `            &lt;p className="mt-3 text-sm leading-5 text-muted-foreground"&gt;` |
| 179 | `              Strengths were not included in this report.` |
| 180 | `            &lt;/p&gt;` |
| 181 | `          )}` |
| 182 | `        &lt;/div&gt;` |
| 183 | `` |
| 184 | `        &lt;div className="rounded-2xl border border-border/80 p-5"&gt;` |
| 185 | `          &lt;div className="flex items-center gap-2"&gt;` |
| 186 | `            &lt;Target className="h-4 w-4 text-primary" /&gt;` |
| 187 | `            &lt;h3 className="text-sm font-semibold"&gt;Focus next&lt;/h3&gt;` |
| 188 | `          &lt;/div&gt;` |
| 189 | `          &lt;p className="mt-3 text-sm font-medium"&gt;` |
| 190 | `            {firstPriority?.weakness \|\| weakestCompetency?.label \|\| summary.most_important_improvement}` |
| 191 | `          &lt;/p&gt;` |
| 192 | `          &lt;p className="mt-1 text-sm leading-5 text-muted-foreground"&gt;` |
| 193 | `            {firstPriority?.action \|\|` |
| 194 | `              weakestCompetency?.improvement_advice[0] \|\|` |
| 195 | `              summary.most_important_improvement}` |
| 196 | `          &lt;/p&gt;` |
| 197 | `          {firstPriority?.why_priority && (` |
| 198 | `            &lt;p className="mt-2 text-xs leading-5 text-muted-foreground"&gt;` |
| 199 | `              Why this matters: {firstPriority.why_priority}` |
| 200 | `            &lt;/p&gt;` |
| 201 | `          )}` |
| 202 | `        &lt;/div&gt;` |
| 203 | `` |
| 204 | `        &lt;div className="rounded-2xl border border-border/80 p-5 sm:col-span-2"&gt;` |
| 205 | `          &lt;div className="flex items-center gap-2"&gt;` |
| 206 | `            &lt;Lightbulb className="h-4 w-4 text-primary" /&gt;` |
| 207 | `            &lt;h3 className="text-sm font-semibold"&gt;Skill gaps from this round&lt;/h3&gt;` |
| 208 | `          &lt;/div&gt;` |
| 209 | `          {skillGaps.length &gt; 0 ? (` |
| 210 | `            &lt;div className="mt-4 grid gap-3 md:grid-cols-3"&gt;` |
| 211 | `              {skillGaps.map((gap) =&gt; (` |
| 212 | `                &lt;div key={gap.key} className="rounded-xl bg-muted/35 p-3"&gt;` |
| 213 | `                  &lt;div className="flex items-center justify-between gap-2"&gt;` |
| 214 | `                    &lt;p className="text-sm font-medium"&gt;{gap.label}&lt;/p&gt;` |
| 215 | `                    &lt;span className="shrink-0 text-xs tabular-nums text-muted-foreground"&gt;` |
| 216 | `                      {gap.score.value}/100` |
| 217 | `                    &lt;/span&gt;` |
| 218 | `                  &lt;/div&gt;` |
| 219 | `                  &lt;p className="mt-2 text-xs leading-5 text-muted-foreground"&gt;{gap.why_it_matters}&lt;/p&gt;` |
| 220 | `                  {gap.improvement_advice[0] && (` |
| 221 | `                    &lt;p className="mt-2 border-t border-border/70 pt-2 text-xs leading-5"&gt;` |
| 222 | `                      Try: {gap.improvement_advice[0]}` |
| 223 | `                    &lt;/p&gt;` |
| 224 | `                  )}` |
| 225 | `                &lt;/div&gt;` |
| 226 | `              ))}` |
| 227 | `            &lt;/div&gt;` |
| 228 | `          ) : (` |
| 229 | `            &lt;p className="mt-3 text-sm leading-5 text-muted-foreground"&gt;` |
| 230 | `              This report did not have enough scored competency evidence to identify skill gaps.` |
| 231 | `            &lt;/p&gt;` |
| 232 | `          )}` |
| 233 | `          {repeatedMistakes.length &gt; 0 && (` |
| 234 | `            &lt;div className="mt-4 border-t border-border/70 pt-3"&gt;` |
| 235 | `              &lt;p className="text-xs font-semibold uppercase tracking-[.12em] text-muted-foreground"&gt;` |
| 236 | `                Repeated pattern` |
| 237 | `              &lt;/p&gt;` |
| 238 | `              {repeatedMistakes.map((mistake) =&gt; (` |
| 239 | `                &lt;p key={mistake.title} className="mt-2 text-sm leading-5 text-muted-foreground"&gt;` |
| 240 | `                  &lt;span className="font-medium text-foreground"&gt;{mistake.title}:&lt;/span&gt;{' '}` |
| 241 | `                  {mistake.root_cause} {mistake.prevention}` |
| 242 | `                &lt;/p&gt;` |
| 243 | `              ))}` |
| 244 | `            &lt;/div&gt;` |
| 245 | `          )}` |
| 246 | `          {answerIssues.length &gt; 0 && (` |
| 247 | `            &lt;div className="mt-4 border-t border-border/70 pt-3"&gt;` |
| 248 | `              &lt;p className="text-xs font-semibold uppercase tracking-[.12em] text-muted-foreground"&gt;` |
| 249 | `                Answers to revisit` |
| 250 | `              &lt;/p&gt;` |
| 251 | `              {answerIssues.map((answer) =&gt; (` |
| 252 | `                &lt;p key={answer.question_number} className="mt-2 text-sm leading-5 text-muted-foreground"&gt;` |
| 253 | `                  &lt;span className="font-medium text-foreground"&gt;Q{answer.question_number}: {answer.question}&lt;/span&gt;` |
| 254 | `                  &lt;span className="mt-1 block"&gt;{answer.correctness_explanation}&lt;/span&gt;` |
| 255 | `                &lt;/p&gt;` |
| 256 | `              ))}` |
| 257 | `            &lt;/div&gt;` |
| 258 | `          )}` |
| 259 | `        &lt;/div&gt;` |
| 260 | `` |
| 261 | `        &lt;div className="rounded-2xl border border-border/80 p-5 sm:col-span-2"&gt;` |
| 262 | `          &lt;div className="flex items-center gap-2"&gt;` |
| 263 | `            &lt;BookOpen className="h-4 w-4 text-primary" /&gt;` |
| 264 | `            &lt;h3 className="text-sm font-semibold"&gt;Your next learning step&lt;/h3&gt;` |
| 265 | `          &lt;/div&gt;` |
| 266 | `          {dayOne ? (` |
| 267 | `            &lt;div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start"&gt;` |
| 268 | `              &lt;div&gt;` |
| 269 | `                &lt;p className="text-sm font-medium"&gt;{dayOne.focus}&lt;/p&gt;` |
| 270 | `                &lt;p className="mt-1 text-sm leading-5 text-muted-foreground"&gt;` |
| 271 | `                  {dayOne.activities.slice(0, 2).join(' · ')}` |
| 272 | `                &lt;/p&gt;` |
| 273 | `                &lt;p className="mt-2 text-xs leading-5 text-muted-foreground"&gt;` |
| 274 | `                  Goal: {dayOne.outcome}` |
| 275 | `                &lt;/p&gt;` |
| 276 | `              &lt;/div&gt;` |
| 277 | `              &lt;Badge variant="secondary" className="w-fit"&gt;` |
| 278 | `                Day {dayOne.day}` |
| 279 | `              &lt;/Badge&gt;` |
| 280 | `            &lt;/div&gt;` |
| 281 | `          ) : report.learning_roadmap.concepts_to_study.length &gt; 0 ? (` |
| 282 | `            &lt;ul className="mt-3 space-y-2"&gt;` |
| 283 | `              {report.learning_roadmap.concepts_to_study.slice(0, 3).map((concept) =&gt; (` |
| 284 | `                &lt;li key={concept.concept} className="text-sm leading-5 text-muted-foreground"&gt;` |
| 285 | `                  &lt;span className="font-medium text-foreground"&gt;{concept.concept}:&lt;/span&gt;{' '}` |
| 286 | `                  {concept.why_it_matters}` |
| 287 | `                &lt;/li&gt;` |
| 288 | `              ))}` |
| 289 | `            &lt;/ul&gt;` |
| 290 | `          ) : (` |
| 291 | `            &lt;p className="mt-3 text-sm leading-5 text-muted-foreground"&gt;` |
| 292 | `              No learning steps were included in this report.` |
| 293 | `            &lt;/p&gt;` |
| 294 | `          )}` |
| 295 | `          {studyTopics.length &gt; 0 && (` |
| 296 | `            &lt;div className="mt-4 border-t border-border/70 pt-3"&gt;` |
| 297 | `              &lt;p className="text-xs font-semibold uppercase tracking-[.12em] text-muted-foreground"&gt;` |
| 298 | `                Topics to revise` |
| 299 | `              &lt;/p&gt;` |
| 300 | `              &lt;div className="mt-2 flex flex-wrap gap-2"&gt;` |
| 301 | `                {studyTopics.map((topic) =&gt; (` |
| 302 | `                  &lt;Badge key={topic.concept} variant="secondary"&gt;{topic.concept}&lt;/Badge&gt;` |
| 303 | `                ))}` |
| 304 | `              &lt;/div&gt;` |
| 305 | `            &lt;/div&gt;` |
| 306 | `          )}` |
| 307 | `          {report.learning_roadmap.revision_questions[0] && (` |
| 308 | `            &lt;p className="mt-3 flex items-start gap-2 border-t border-border/70 pt-3 text-sm leading-5 text-muted-foreground"&gt;` |
| 309 | `              &lt;Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" /&gt;` |
| 310 | `              Practice question: {report.learning_roadmap.revision_questions[0]}` |
| 311 | `            &lt;/p&gt;` |
| 312 | `          )}` |
| 313 | `          {nextMock.focus && (` |
| 314 | `            &lt;div className="mt-3 border-t border-border/70 pt-3"&gt;` |
| 315 | `              &lt;div className="flex flex-wrap items-center justify-between gap-2 text-xs"&gt;` |
| 316 | `                &lt;span className="font-medium"&gt;Next mock: {nextMock.focus}&lt;/span&gt;` |
| 317 | `                &lt;span className="text-muted-foreground"&gt;` |
| 318 | `                  {nextMock.format} · {nextMock.duration_minutes} min` |
| 319 | `                &lt;/span&gt;` |
| 320 | `              &lt;/div&gt;` |
| 321 | `              {nextMock.success_criteria.length &gt; 0 && (` |
| 322 | `                &lt;p className="mt-2 text-xs leading-5 text-muted-foreground"&gt;` |
| 323 | `                  Target: {nextMock.success_criteria.slice(0, 2).join(' · ')}` |
| 324 | `                &lt;/p&gt;` |
| 325 | `              )}` |
| 326 | `            &lt;/div&gt;` |
| 327 | `          )}` |
| 328 | `        &lt;/div&gt;` |
| 329 | `      &lt;/div&gt;` |
| 330 | `    &lt;/div&gt;` |
| 331 | `  );` |
| 332 | `}` |
| 333 | `` |
| 334 | `export function CareerReadinessCard({` |
| 335 | `  interview,` |
| 336 | `  report,` |
| 337 | `  isLoading,` |
| 338 | `  error,` |
| 339 | `  historyError,` |
| 340 | `  onRetry,` |
| 341 | `  onRetryHistory,` |
| 342 | `}: CareerReadinessCardProps) {` |
| 343 | `  return (` |
| 344 | `    &lt;Card className="border-border/80 shadow-sm"&gt;` |
| 345 | `      &lt;CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0"&gt;` |
| 346 | `        &lt;div&gt;` |
| 347 | `          &lt;div className="mb-2 flex items-center gap-2 text-primary"&gt;` |
| 348 | `            &lt;Sparkles className="h-4 w-4" /&gt;` |
| 349 | `            &lt;span className="text-xs font-semibold uppercase tracking-[.16em]"&gt;AI career readiness&lt;/span&gt;` |
| 350 | `          &lt;/div&gt;` |
| 351 | `          &lt;CardTitle className="text-xl tracking-tight"&gt;Your coach’s latest insights&lt;/CardTitle&gt;` |
| 352 | `          &lt;CardDescription className="mt-1"&gt;` |
| 353 | `            Grounded in your saved interview report and recorded answers.` |
| 354 | `          &lt;/CardDescription&gt;` |
| 355 | `        &lt;/div&gt;` |
| 356 | `        {interview && (` |
| 357 | `          &lt;Button variant="outline" size="sm" className="shrink-0" asChild&gt;` |
| 358 | `            &lt;Link href={`/dashboard/interviews/${interview.id}`}&gt;` |
| 359 | `              Full report &lt;ArrowRight className="h-4 w-4" /&gt;` |
| 360 | `            &lt;/Link&gt;` |
| 361 | `          &lt;/Button&gt;` |
| 362 | `        )}` |
| 363 | `      &lt;/CardHeader&gt;` |
| 364 | `      &lt;CardContent&gt;` |
| 365 | `        {isLoading ? (` |
| 366 | `          &lt;div className="grid gap-4 lg:grid-cols-2"&gt;` |
| 367 | `            &lt;Skeleton className="h-48 rounded-2xl" /&gt;` |
| 368 | `            &lt;Skeleton className="h-48 rounded-2xl" /&gt;` |
| 369 | `          &lt;/div&gt;` |
| 370 | `        ) : error ? (` |
| 371 | `          &lt;Alert variant="destructive"&gt;` |
| 372 | `            &lt;CircleAlert className="h-4 w-4" /&gt;` |
| 373 | `            &lt;AlertDescription className="flex flex-wrap items-center justify-between gap-3"&gt;` |
| 374 | `              &lt;span&gt;Couldn’t load your latest assessment. Your interview history is still available.&lt;/span&gt;` |
| 375 | `              &lt;Button variant="outline" size="sm" onClick={onRetry}&gt;` |
| 376 | `                &lt;RefreshCw className="h-4 w-4" /&gt; Try again` |
| 377 | `              &lt;/Button&gt;` |
| 378 | `            &lt;/AlertDescription&gt;` |
| 379 | `          &lt;/Alert&gt;` |
| 380 | `        ) : !interview && historyError ? (` |
| 381 | `          &lt;Alert variant="destructive"&gt;` |
| 382 | `            &lt;AlertDescription className="flex flex-wrap items-center justify-between gap-3"&gt;` |
| 383 | `              &lt;span&gt;Interview history couldn’t be loaded, so readiness insights are unavailable.&lt;/span&gt;` |
| 384 | `              &lt;Button variant="outline" size="sm" onClick={onRetryHistory}&gt;` |
| 385 | `                &lt;RefreshCw className="h-4 w-4" /&gt; Try again` |
| 386 | `              &lt;/Button&gt;` |
| 387 | `            &lt;/AlertDescription&gt;` |
| 388 | `          &lt;/Alert&gt;` |
| 389 | `        ) : !interview ? (` |
| 390 | `          &lt;div className="rounded-2xl border border-dashed border-border bg-muted/25 px-5 py-8 text-center"&gt;` |
| 391 | `            &lt;Sparkles className="mx-auto h-7 w-7 text-primary/70" /&gt;` |
| 392 | `            &lt;p className="mt-3 font-medium"&gt;Your first round is the starting point&lt;/p&gt;` |
| 393 | `            &lt;p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground"&gt;` |
| 394 | `              Complete an interview to get a report-based readiness snapshot, skill gaps, and a learning plan.` |
| 395 | `            &lt;/p&gt;` |
| 396 | `            &lt;Button className="mt-4" asChild&gt;` |
| 397 | `              &lt;Link href="/dashboard/interviews"&gt;Start an interview&lt;/Link&gt;` |
| 398 | `            &lt;/Button&gt;` |
| 399 | `          &lt;/div&gt;` |
| 400 | `        ) : report?.status === 'ready' && report.report ? (` |
| 401 | `          &lt;ReadyAssessment interview={interview} report={report.report} /&gt;` |
| 402 | `        ) : (` |
| 403 | `          &lt;ReportUnavailable` |
| 404 | `            interview={interview}` |
| 405 | `            status={report?.status ?? 'not_generated'}` |
| 406 | `            message={report?.message}` |
| 407 | `          /&gt;` |
| 408 | `        )}` |
| 409 | `      &lt;/CardContent&gt;` |
| 410 | `    &lt;/Card&gt;` |
| 411 | `  );` |
| 412 | `}` |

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
