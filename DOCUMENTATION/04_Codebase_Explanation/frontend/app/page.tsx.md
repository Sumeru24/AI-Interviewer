# File: `frontend/app/page.tsx`

## 1. File Path

- Repository path: `frontend/app/page.tsx`
- Source file line count: 320

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import Link from 'next/link';` |
| 2 | `import { useEffect } from 'react';` |
| 3 | `import { useRouter } from 'next/navigation';` |
| 4 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 5 | `import { Button } from '@/components/ui/button';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 63 | Function/export | `HomePage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import Link from 'next/link';` |
| 4 | `import { useEffect } from 'react';` |
| 5 | `import { useRouter } from 'next/navigation';` |
| 6 | `import {` |
| 7 | `  ArrowRight,` |
| 8 | `  ArrowUpRight,` |
| 9 | `  BrainCircuit,` |
| 10 | `  Check,` |
| 11 | `  CheckCircle2,` |
| 12 | `  Code2,` |
| 13 | `  FileText,` |
| 14 | `  Mic2,` |
| 15 | `  Sparkles,` |
| 16 | `  Target,` |
| 17 | `} from 'lucide-react';` |
| 18 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 19 | `import { Button } from '@/components/ui/button';` |
| 20 | `` |
| 21 | `const interviewModes = [` |
| 22 | `  {` |
| 23 | `    title: 'Technical interviews',` |
| 24 | `    description: 'Work through coding questions and explain the decisions behind your solution.',` |
| 25 | `    icon: Code2,` |
| 26 | `  },` |
| 27 | `  {` |
| 28 | `    title: 'Behavioral interviews',` |
| 29 | `    description: 'Practice structured answers grounded in your own experience and resume.',` |
| 30 | `    icon: BrainCircuit,` |
| 31 | `  },` |
| 32 | `  {` |
| 33 | `    title: 'Live voice practice',` |
| 34 | `    description: 'Answer out loud with an adaptive interviewer and build confidence under pressure.',` |
| 35 | `    icon: Mic2,` |
| 36 | `  },` |
| 37 | `];` |
| 38 | `` |
| 39 | `const steps = [` |
| 40 | `  {` |
| 41 | `    number: '01',` |
| 42 | `    title: 'Prepare for your role',` |
| 43 | `    description: 'Add your resume and the role you are targeting to make each session more relevant.',` |
| 44 | `    icon: FileText,` |
| 45 | `    detail: 'Resume + role context',` |
| 46 | `  },` |
| 47 | `  {` |
| 48 | `    number: '02',` |
| 49 | `    title: 'Practice out loud',` |
| 50 | `    description: 'Meet realistic questions, follow-ups, and coding tasks in a focused practice session.',` |
| 51 | `    icon: Mic2,` |
| 52 | `    detail: 'Voice + coding sessions',` |
| 53 | `  },` |
| 54 | `  {` |
| 55 | `    number: '03',` |
| 56 | `    title: 'Review and improve',` |
| 57 | `    description: 'Get clear feedback on what worked and what to strengthen before the next round.',` |
| 58 | `    icon: Target,` |
| 59 | `    detail: 'Feedback you can use',` |
| 60 | `  },` |
| 61 | `];` |
| 62 | `` |
| 63 | `export default function HomePage() {` |
| 64 | `  const router = useRouter();` |
| 65 | `  const { isAuthenticated, isLoading } = useAuthStore();` |
| 66 | `` |
| 67 | `  useEffect(() =&gt; {` |
| 68 | `    if (!isLoading && isAuthenticated) {` |
| 69 | `      router.push('/dashboard');` |
| 70 | `    }` |
| 71 | `  }, [isAuthenticated, isLoading, router]);` |
| 72 | `` |
| 73 | `  if (isLoading) {` |
| 74 | `    return (` |
| 75 | `      &lt;div className="flex min-h-[60vh] items-center justify-center"&gt;` |
| 76 | `        &lt;div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /&gt;` |
| 77 | `      &lt;/div&gt;` |
| 78 | `    );` |
| 79 | `  }` |
| 80 | `` |
| 81 | `  if (isAuthenticated) return null;` |
| 82 | `` |
| 83 | `  return (` |
| 84 | `    &lt;div className="overflow-hidden bg-background"&gt;` |
| 85 | `      &lt;section className="relative isolate"&gt;` |
| 86 | `        &lt;div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_22%,rgba(107,143,112,.16),transparent_36%),radial-gradient(ellipse_at_12%_82%,rgba(232,222,193,.38),transparent_38%)]" /&gt;` |
| 87 | `        &lt;div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-16 md:px-10 md:pb-28 md:pt-24 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] lg:gap-16"&gt;` |
| 88 | `          &lt;div className="enter-up min-w-0"&gt;` |
| 89 | `            &lt;div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-2 text-sm font-medium text-primary shadow-sm"&gt;` |
| 90 | `              &lt;Sparkles className="h-4 w-4" /&gt;` |
| 91 | `              A calmer way to prepare` |
| 92 | `            &lt;/div&gt;` |
| 93 | `            &lt;h1 className="max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.06em] md:text-7xl"&gt;` |
| 94 | `              Your next interview starts with practice.` |
| 95 | `            &lt;/h1&gt;` |
| 96 | `            &lt;p className="mt-7 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl"&gt;` |
| 97 | `              Get ready with realistic AI interviews, useful feedback, and practice built around the role you want.` |
| 98 | `            &lt;/p&gt;` |
| 99 | `            &lt;div className="mt-9 flex flex-col gap-3 sm:flex-row"&gt;` |
| 100 | `              &lt;Button size="lg" className="h-12 px-6 shadow-[0_12px_30px_rgba(54,91,61,.18)]" asChild&gt;` |
| 101 | `                &lt;Link href="/register"&gt;` |
| 102 | `                  Start practicing &lt;ArrowRight className="h-4 w-4" /&gt;` |
| 103 | `                &lt;/Link&gt;` |
| 104 | `              &lt;/Button&gt;` |
| 105 | `              &lt;Button size="lg" variant="outline" className="h-12 bg-card/70 px-6" asChild&gt;` |
| 106 | `                &lt;Link href="#how-it-works"&gt;See how it works&lt;/Link&gt;` |
| 107 | `              &lt;/Button&gt;` |
| 108 | `            &lt;/div&gt;` |
| 109 | `            &lt;div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground"&gt;` |
| 110 | `              &lt;span className="inline-flex items-center gap-2"&gt;&lt;Check className="h-4 w-4 text-primary" /&gt; Practice at your pace&lt;/span&gt;` |
| 111 | `              &lt;span className="inline-flex items-center gap-2"&gt;&lt;Check className="h-4 w-4 text-primary" /&gt; Feedback after each round&lt;/span&gt;` |
| 112 | `            &lt;/div&gt;` |
| 113 | `          &lt;/div&gt;` |
| 114 | `` |
| 115 | `          &lt;div className="enter-up enter-up-delay-2 relative mx-auto w-full min-w-0 max-w-[620px]"&gt;` |
| 116 | `            &lt;div className="absolute -left-8 top-12 h-32 w-32 rounded-full bg-primary/10 blur-3xl" /&gt;` |
| 117 | `            &lt;div className="absolute -bottom-8 right-4 h-40 w-40 rounded-full bg-amber-200/30 blur-3xl" /&gt;` |
| 118 | `            &lt;div className="float-soft relative rounded-[28px] border border-border/80 bg-card/80 p-2.5 shadow-[0_32px_90px_rgba(39,53,39,.16)] backdrop-blur"&gt;` |
| 119 | `              &lt;div className="overflow-hidden rounded-[21px] border border-border/80 bg-[#f7f7f1]"&gt;` |
| 120 | `                &lt;div className="flex items-center justify-between border-b border-border/80 bg-white/80 px-5 py-4"&gt;` |
| 121 | `                  &lt;div className="flex items-center gap-3"&gt;` |
| 122 | `                    &lt;div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"&gt;` |
| 123 | `                      &lt;BrainCircuit className="h-5 w-5" /&gt;` |
| 124 | `                    &lt;/div&gt;` |
| 125 | `                    &lt;div&gt;` |
| 126 | `                      &lt;p className="text-sm font-semibold"&gt;Practice session&lt;/p&gt;` |
| 127 | `                      &lt;p className="text-xs text-muted-foreground"&gt;Software engineer · Behavioral&lt;/p&gt;` |
| 128 | `                    &lt;/div&gt;` |
| 129 | `                  &lt;/div&gt;` |
| 130 | `                  &lt;span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800"&gt;` |
| 131 | `                    &lt;span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /&gt;` |
| 132 | `                    Ready` |
| 133 | `                  &lt;/span&gt;` |
| 134 | `                &lt;/div&gt;` |
| 135 | `                &lt;div className="grid min-w-0 gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_180px]"&gt;` |
| 136 | `                  &lt;div className="space-y-4"&gt;` |
| 137 | `                    &lt;div className="rounded-2xl border border-border/80 bg-white p-5 shadow-sm"&gt;` |
| 138 | `                      &lt;div className="flex items-center justify-between"&gt;` |
| 139 | `                        &lt;span className="text-xs font-semibold uppercase tracking-[.15em] text-muted-foreground"&gt;Your interviewer&lt;/span&gt;` |
| 140 | `                        &lt;span className="text-xs text-muted-foreground"&gt;Question 03&lt;/span&gt;` |
| 141 | `                      &lt;/div&gt;` |
| 142 | `                      &lt;p className="mt-4 text-lg font-medium leading-7 tracking-tight"&gt;` |
| 143 | `                        Tell me about a time you had to make a difficult trade-off.` |
| 144 | `                      &lt;/p&gt;` |
| 145 | `                      &lt;p className="mt-2 text-sm leading-6 text-muted-foreground"&gt;` |
| 146 | `                        Take a moment to think. I’ll ask a follow-up about your decision.` |
| 147 | `                      &lt;/p&gt;` |
| 148 | `                      &lt;div className="mt-5 flex items-center gap-3 rounded-xl bg-[#f3f4ed] p-3"&gt;` |
| 149 | `                        &lt;div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white"&gt;` |
| 150 | `                          &lt;Mic2 className="h-4 w-4" /&gt;` |
| 151 | `                        &lt;/div&gt;` |
| 152 | `                        &lt;div className="flex-1"&gt;` |
| 153 | `                          &lt;p className="text-xs font-medium"&gt;Your answer&lt;/p&gt;` |
| 154 | `                          &lt;div className="mt-2 flex h-3 items-center gap-1"&gt;` |
| 155 | `                            {[2, 4, 7, 5, 9, 6, 3, 8, 4, 7, 3, 6, 9, 4, 2, 5, 8, 4, 6, 3, 7, 2, 5, 8].map((height, index) =&gt; (` |
| 156 | `                              &lt;span key={index} className="w-1 rounded-full bg-primary/55" style={{ height: `${height * 2}px` }} /&gt;` |
| 157 | `                            ))}` |
| 158 | `                          &lt;/div&gt;` |
| 159 | `                        &lt;/div&gt;` |
| 160 | `                        &lt;span className="text-xs tabular-nums text-muted-foreground"&gt;00:42&lt;/span&gt;` |
| 161 | `                      &lt;/div&gt;` |
| 162 | `                    &lt;/div&gt;` |
| 163 | `                    &lt;div className="rounded-2xl border border-primary/10 bg-primary/[.045] p-4"&gt;` |
| 164 | `                      &lt;div className="flex items-start gap-3"&gt;` |
| 165 | `                        &lt;div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm"&gt;` |
| 166 | `                          &lt;Sparkles className="h-4 w-4" /&gt;` |
| 167 | `                        &lt;/div&gt;` |
| 168 | `                        &lt;div&gt;` |
| 169 | `                          &lt;p className="text-sm font-semibold"&gt;A helpful reminder&lt;/p&gt;` |
| 170 | `                          &lt;p className="mt-1 text-sm leading-6 text-muted-foreground"&gt;Set the context, explain your action, then share the outcome.&lt;/p&gt;` |
| 171 | `                        &lt;/div&gt;` |
| 172 | `                      &lt;/div&gt;` |
| 173 | `                    &lt;/div&gt;` |
| 174 | `                  &lt;/div&gt;` |
| 175 | `                  &lt;div className="flex gap-3 sm:flex-col"&gt;` |
| 176 | `                    &lt;div className="flex min-h-[130px] flex-1 flex-col justify-between rounded-2xl bg-[#1f2c21] p-4 text-white sm:flex-none"&gt;` |
| 177 | `                      &lt;div className="flex items-center justify-between text-white/65"&gt;` |
| 178 | `                        &lt;span className="text-xs"&gt;Session progress&lt;/span&gt;` |
| 179 | `                        &lt;span className="text-xs"&gt;03 / 08&lt;/span&gt;` |
| 180 | `                      &lt;/div&gt;` |
| 181 | `                      &lt;div&gt;` |
| 182 | `                        &lt;div className="mb-2 h-1.5 overflow-hidden rounded-full bg-white/15"&gt;` |
| 183 | `                          &lt;div className="h-full w-[38%] rounded-full bg-emerald-300" /&gt;` |
| 184 | `                        &lt;/div&gt;` |
| 185 | `                        &lt;p className="text-sm font-medium"&gt;You’re finding your rhythm.&lt;/p&gt;` |
| 186 | `                      &lt;/div&gt;` |
| 187 | `                    &lt;/div&gt;` |
| 188 | `                    &lt;div className="flex min-h-[130px] flex-1 flex-col justify-between rounded-2xl border border-border/80 bg-white p-4 sm:flex-none"&gt;` |
| 189 | `                      &lt;span className="text-xs text-muted-foreground"&gt;After your session&lt;/span&gt;` |
| 190 | `                      &lt;div&gt;` |
| 191 | `                        &lt;div className="flex items-center gap-2 text-primary"&gt;` |
| 192 | `                          &lt;CheckCircle2 className="h-4 w-4" /&gt;` |
| 193 | `                          &lt;span className="text-sm font-semibold"&gt;Personalized review&lt;/span&gt;` |
| 194 | `                        &lt;/div&gt;` |
| 195 | `                        &lt;p className="mt-2 text-xs leading-5 text-muted-foreground"&gt;Strengths, opportunities, and next steps.&lt;/p&gt;` |
| 196 | `                      &lt;/div&gt;` |
| 197 | `                    &lt;/div&gt;` |
| 198 | `                  &lt;/div&gt;` |
| 199 | `                &lt;/div&gt;` |
| 200 | `                &lt;div className="flex items-center justify-between border-t border-border/80 bg-white/70 px-5 py-3 text-xs text-muted-foreground"&gt;` |
| 201 | `                  &lt;span&gt;Example session preview&lt;/span&gt;` |
| 202 | `                  &lt;span className="inline-flex items-center gap-1.5"&gt;&lt;span className="h-1.5 w-1.5 rounded-full bg-primary" /&gt; Built for focused practice&lt;/span&gt;` |
| 203 | `                &lt;/div&gt;` |
| 204 | `              &lt;/div&gt;` |
| 205 | `            &lt;/div&gt;` |
| 206 | `          &lt;/div&gt;` |
| 207 | `        &lt;/div&gt;` |
| 208 | `      &lt;/section&gt;` |
| 209 | `` |
| 210 | `      &lt;section className="border-y border-border/70 bg-[#f3f2ea]"&gt;` |
| 211 | `        &lt;div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-7 md:flex-row md:items-center md:justify-between md:px-10"&gt;` |
| 212 | `          &lt;p className="text-sm font-medium text-muted-foreground"&gt;Practice for the format you’re facing&lt;/p&gt;` |
| 213 | `          &lt;div className="flex flex-wrap gap-2"&gt;` |
| 214 | `            {['Behavioral', 'Technical', 'System design', 'Voice practice', 'Resume-based'].map((item) =&gt; (` |
| 215 | `              &lt;span key={item} className="rounded-full border border-border bg-background/80 px-3.5 py-2 text-xs font-medium text-foreground/75"&gt;{item}&lt;/span&gt;` |
| 216 | `            ))}` |
| 217 | `          &lt;/div&gt;` |
| 218 | `        &lt;/div&gt;` |
| 219 | `      &lt;/section&gt;` |
| 220 | `` |
| 221 | `      &lt;section id="how-it-works" className="scroll-mt-24 px-6 py-20 md:px-10 md:py-28"&gt;` |
| 222 | `        &lt;div className="mx-auto max-w-7xl"&gt;` |
| 223 | `          &lt;div className="mx-auto max-w-2xl text-center"&gt;` |
| 224 | `            &lt;p className="text-xs font-semibold uppercase tracking-[.2em] text-primary"&gt;A little structure goes a long way&lt;/p&gt;` |
| 225 | `            &lt;h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] md:text-5xl"&gt;Prepare. Practice. Improve.&lt;/h2&gt;` |
| 226 | `            &lt;p className="mt-4 text-lg leading-8 text-muted-foreground"&gt;One clear loop to help you walk into your next interview feeling more prepared.&lt;/p&gt;` |
| 227 | `          &lt;/div&gt;` |
| 228 | `          &lt;div className="mt-12 grid gap-4 md:grid-cols-3"&gt;` |
| 229 | `            {steps.map((step) =&gt; {` |
| 230 | `              const Icon = step.icon;` |
| 231 | `              return (` |
| 232 | `                &lt;article key={step.number} className="group rounded-[24px] border border-border/80 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(39,53,39,.08)] md:p-7"&gt;` |
| 233 | `                  &lt;div className="flex items-center justify-between"&gt;` |
| 234 | `                    &lt;span className="text-sm font-semibold text-primary"&gt;{step.number} &lt;span className="text-muted-foreground/60"&gt;/ 03&lt;/span&gt;&lt;/span&gt;` |
| 235 | `                    &lt;div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/8 text-primary transition-colors group-hover:bg-primary group-hover:text-white"&gt;` |
| 236 | `                      &lt;Icon className="h-5 w-5" /&gt;` |
| 237 | `                    &lt;/div&gt;` |
| 238 | `                  &lt;/div&gt;` |
| 239 | `                  &lt;h3 className="mt-10 text-xl font-semibold tracking-tight"&gt;{step.title}&lt;/h3&gt;` |
| 240 | `                  &lt;p className="mt-3 min-h-[72px] text-sm leading-6 text-muted-foreground"&gt;{step.description}&lt;/p&gt;` |
| 241 | `                  &lt;div className="mt-6 border-t border-border/70 pt-4 text-xs font-medium text-foreground/65"&gt;{step.detail}&lt;/div&gt;` |
| 242 | `                &lt;/article&gt;` |
| 243 | `              );` |
| 244 | `            })}` |
| 245 | `          &lt;/div&gt;` |
| 246 | `        &lt;/div&gt;` |
| 247 | `      &lt;/section&gt;` |
| 248 | `` |
| 249 | `      &lt;section id="features" className="scroll-mt-24 bg-[#f3f2ea] px-6 py-20 md:px-10 md:py-28"&gt;` |
| 250 | `        &lt;div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-start"&gt;` |
| 251 | `          &lt;div className="lg:sticky lg:top-28"&gt;` |
| 252 | `            &lt;p className="text-xs font-semibold uppercase tracking-[.2em] text-primary"&gt;Made for the whole round&lt;/p&gt;` |
| 253 | `            &lt;h2 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-.05em] md:text-5xl"&gt;A better kind of interview prep.&lt;/h2&gt;` |
| 254 | `            &lt;p className="mt-5 max-w-md text-base leading-7 text-muted-foreground"&gt;Build confidence by practicing the parts that matter: how you solve, explain, and learn.&lt;/p&gt;` |
| 255 | `            &lt;Button className="mt-7" variant="outline" asChild&gt;` |
| 256 | `              &lt;Link href="/register"&gt;Try a practice round &lt;ArrowRight className="h-4 w-4" /&gt;&lt;/Link&gt;` |
| 257 | `            &lt;/Button&gt;` |
| 258 | `          &lt;/div&gt;` |
| 259 | `          &lt;div className="grid gap-4 sm:grid-cols-2"&gt;` |
| 260 | `            {interviewModes.map((mode) =&gt; {` |
| 261 | `              const Icon = mode.icon;` |
| 262 | `              return (` |
| 263 | `                &lt;article key={mode.title} className="rounded-[22px] border border-border/80 bg-background p-6 md:p-7"&gt;` |
| 264 | `                  &lt;div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/8 text-primary"&gt;` |
| 265 | `                    &lt;Icon className="h-5 w-5" /&gt;` |
| 266 | `                  &lt;/div&gt;` |
| 267 | `                  &lt;h3 className="mt-7 text-lg font-semibold"&gt;{mode.title}&lt;/h3&gt;` |
| 268 | `                  &lt;p className="mt-2 text-sm leading-6 text-muted-foreground"&gt;{mode.description}&lt;/p&gt;` |
| 269 | `                  &lt;div className="mt-5 flex items-center gap-2 text-xs font-medium text-primary"&gt;` |
| 270 | `                    &lt;CheckCircle2 className="h-4 w-4" /&gt; Practice with useful feedback` |
| 271 | `                  &lt;/div&gt;` |
| 272 | `                &lt;/article&gt;` |
| 273 | `              );` |
| 274 | `            })}` |
| 275 | `            &lt;article className="rounded-[22px] bg-[#1f2c21] p-6 text-white sm:col-span-2 md:p-7"&gt;` |
| 276 | `              &lt;div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"&gt;` |
| 277 | `                &lt;div className="max-w-lg"&gt;` |
| 278 | `                  &lt;div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-200"&gt;` |
| 279 | `                    &lt;FileText className="h-5 w-5" /&gt;` |
| 280 | `                  &lt;/div&gt;` |
| 281 | `                  &lt;h3 className="mt-7 text-lg font-semibold"&gt;Make your experience part of the prep&lt;/h3&gt;` |
| 282 | `                  &lt;p className="mt-2 text-sm leading-6 text-white/65"&gt;Add a resume and job description to give your practice more context, then review progress across sessions.&lt;/p&gt;` |
| 283 | `                &lt;/div&gt;` |
| 284 | `                &lt;Link href="/register" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-200 transition-colors hover:text-white"&gt;` |
| 285 | `                  Get started &lt;ArrowUpRight className="h-4 w-4" /&gt;` |
| 286 | `                &lt;/Link&gt;` |
| 287 | `              &lt;/div&gt;` |
| 288 | `            &lt;/article&gt;` |
| 289 | `          &lt;/div&gt;` |
| 290 | `        &lt;/div&gt;` |
| 291 | `      &lt;/section&gt;` |
| 292 | `` |
| 293 | `      &lt;section id="interview-types" className="scroll-mt-24 px-6 py-20 md:px-10 md:py-28"&gt;` |
| 294 | `        &lt;div className="mx-auto max-w-7xl rounded-[30px] bg-[#1f2c21] px-7 py-12 text-white md:px-12 md:py-16"&gt;` |
| 295 | `          &lt;div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end"&gt;` |
| 296 | `            &lt;div&gt;` |
| 297 | `              &lt;p className="text-sm font-medium text-emerald-200"&gt;Your next round is worth preparing for&lt;/p&gt;` |
| 298 | `              &lt;h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-.05em] md:text-5xl"&gt;Show up ready to talk about your best work.&lt;/h2&gt;` |
| 299 | `              &lt;p className="mt-4 max-w-xl leading-7 text-white/65"&gt;Start with one practice round. Keep what works, improve what doesn’t, and go again.&lt;/p&gt;` |
| 300 | `            &lt;/div&gt;` |
| 301 | `            &lt;Button size="lg" className="h-12 bg-white px-6 text-[#1f2c21] hover:bg-white/90" asChild&gt;` |
| 302 | `              &lt;Link href="/register"&gt;Create your free account &lt;ArrowRight className="h-4 w-4" /&gt;&lt;/Link&gt;` |
| 303 | `            &lt;/Button&gt;` |
| 304 | `          &lt;/div&gt;` |
| 305 | `        &lt;/div&gt;` |
| 306 | `      &lt;/section&gt;` |
| 307 | `` |
| 308 | `      &lt;footer className="border-t border-border/70 bg-[#f3f2ea]"&gt;` |
| 309 | `        &lt;div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-10"&gt;` |
| 310 | `          &lt;Link href="/" className="font-semibold tracking-tight text-foreground"&gt;InterviewAI&lt;/Link&gt;` |
| 311 | `          &lt;p&gt;Practice with purpose. Interview with confidence.&lt;/p&gt;` |
| 312 | `          &lt;div className="flex gap-5"&gt;` |
| 313 | `            &lt;Link href="/login" className="transition-colors hover:text-foreground"&gt;Sign in&lt;/Link&gt;` |
| 314 | `            &lt;Link href="/register" className="transition-colors hover:text-foreground"&gt;Get started&lt;/Link&gt;` |
| 315 | `          &lt;/div&gt;` |
| 316 | `        &lt;/div&gt;` |
| 317 | `      &lt;/footer&gt;` |
| 318 | `    &lt;/div&gt;` |
| 319 | `  );` |
| 320 | `}` |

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
