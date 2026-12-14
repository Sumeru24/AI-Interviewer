# File: `frontend/components/interview/interview-plan-panel.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/interview-plan-panel.tsx`
- Source file line count: 390

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { CheckCircle2, ChevronDown, Circle, Clock3, ListChecks } from 'lucide-react';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 113 | Function/export | `getPhaseDurations` |
| 130 | Function/export | `buildInterviewPlan` |
| 160 | Function/export | `formatClock` |
| 166 | Function/export | `getPhaseState` |
| 180 | Function/export | `InterviewPlanPanel` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `import { CheckCircle2, ChevronDown, Circle, Clock3, ListChecks } from 'lucide-react';` |
| 2 | `import {` |
| 3 | `  INTERVIEW_DURATION_OPTIONS,` |
| 4 | `  type Interview,` |
| 5 | `  type InterviewDuration,` |
| 6 | `} from '@/lib/api/interviews';` |
| 7 | `` |
| 8 | `type InterviewPlanPhase = {` |
| 9 | `  label: string;` |
| 10 | `  shortLabel: string;` |
| 11 | `  offset: number;` |
| 12 | `  end: number;` |
| 13 | `  duration: number;` |
| 14 | `  objective: string;` |
| 15 | `  topics: { title: string; detail: string }[];` |
| 16 | `  questionTypes: string[];` |
| 17 | `  skills: string[];` |
| 18 | `  difficulty: string;` |
| 19 | `  criteria: string[];` |
| 20 | `  outcome: string;` |
| 21 | `  focusTopicIndexes?: Partial&lt;Record&lt;InterviewDuration, number[]&gt;&gt;;` |
| 22 | `};` |
| 23 | `` |
| 24 | `const phaseDefinitions: InterviewPlanPhase[] = [` |
| 25 | `  {` |
| 26 | `    label: 'Introduction & Welcome',` |
| 27 | `    shortLabel: 'Welcome',` |
| 28 | `    offset: 0,` |
| 29 | `    end: 5,` |
| 30 | `    duration: 5,` |
| 31 | `    objective: "Understand the candidate's background, communication skills, and professional interests.",` |
| 32 | `    topics: [` |
| 33 | `      { title: 'Candidate introduction', detail: 'A concise summary of experience and interests.' },` |
| 34 | `      { title: 'Educational background', detail: 'Relevant study, coursework, and learning.' },` |
| 35 | `      { title: 'Career objectives', detail: 'The role and growth the candidate is looking for.' },` |
| 36 | `      { title: 'Interview expectations', detail: 'A quick alignment on format and goals.' },` |
| 37 | `    ],` |
| 38 | `    focusTopicIndexes: { 10: [0, 2], 20: [0, 1, 2] },` |
| 39 | `    questionTypes: ['Opening and warm-up prompts', 'Education and motivation questions'],` |
| 40 | `    skills: ['Clear communication', 'Self-awareness', 'Professional motivation'],` |
| 41 | `    difficulty: 'Foundation',` |
| 42 | `    criteria: ['Introduces relevant background clearly', 'Explains goals with focus', 'Communicates confidently'],` |
| 43 | `    outcome: 'A shared understanding of the candidate and the interview ahead.',` |
| 44 | `  },` |
| 45 | `  {` |
| 46 | `    label: 'Experience & Resume Deep Dive',` |
| 47 | `    shortLabel: 'Experience',` |
| 48 | `    offset: 5,` |
| 49 | `    end: 15,` |
| 50 | `    duration: 10,` |
| 51 | `    objective: 'Evaluate practical knowledge and the ability to explain experience and decisions.',` |
| 52 | `    topics: [` |
| 53 | `      { title: 'Resume-based questions', detail: 'Clarify the scope and impact of previous work.' },` |
| 54 | `      { title: 'Academic projects', detail: 'Explore goals, contributions, and results.' },` |
| 55 | `      { title: 'Internship experience', detail: 'Discuss responsibilities and collaboration.' },` |
| 56 | `      { title: 'Technologies used', detail: 'Understand tools chosen and how they were applied.' },` |
| 57 | `      { title: 'Technical decisions', detail: 'Unpack alternatives and trade-offs.' },` |
| 58 | `      { title: 'Challenges and problem-solving', detail: 'Learn how obstacles were handled.' },` |
| 59 | `    ],` |
| 60 | `    focusTopicIndexes: { 10: [0, 1, 5], 20: [0, 1, 4, 5] },` |
| 61 | `    questionTypes: ['Resume and project deep dives', 'Behavioral questions about decisions and challenges'],` |
| 62 | `    skills: ['Ownership', 'Practical technical judgment', 'Structured explanation', 'Problem-solving'],` |
| 63 | `    difficulty: 'Intermediate',` |
| 64 | `    criteria: ['Explains personal contribution', 'Supports decisions with context', 'Connects actions to outcomes'],` |
| 65 | `    outcome: 'Evidence of hands-on experience and thoughtful decision-making.',` |
| 66 | `  },` |
| 67 | `  {` |
| 68 | `    label: 'Technical & Live Coding',` |
| 69 | `    shortLabel: 'Technical',` |
| 70 | `    offset: 15,` |
| 71 | `    end: 35,` |
| 72 | `    duration: 20,` |
| 73 | `    objective: 'Evaluate technical knowledge, coding ability, and logical reasoning.',` |
| 74 | `    topics: [` |
| 75 | `      { title: 'Programming fundamentals', detail: 'Apply language and core programming concepts.' },` |
| 76 | `      { title: 'Data structures and algorithms', detail: 'Select and use suitable approaches.' },` |
| 77 | `      { title: 'Object-oriented programming', detail: 'Explain modeling, interfaces, and design choices.' },` |
| 78 | `      { title: 'Database fundamentals', detail: 'Discuss data modeling and query basics.' },` |
| 79 | `      { title: 'Problem-solving', detail: 'Break a problem into clear, testable steps.' },` |
| 80 | `      { title: 'Live coding challenge', detail: 'Implement a solution and communicate while working.' },` |
| 81 | `      { title: 'Time and space complexity', detail: 'Analyze the cost and trade-offs of the solution.' },` |
| 82 | `    ],` |
| 83 | `    focusTopicIndexes: { 10: [1, 4, 5, 6], 20: [0, 1, 4, 5, 6] },` |
| 84 | `    questionTypes: ['Technical concept questions', 'Live coding and test-case follow-ups', 'Complexity analysis'],` |
| 85 | `    skills: ['Technical fundamentals', 'Algorithmic reasoning', 'Code clarity', 'Testing', 'Communication'],` |
| 86 | `    difficulty: 'Intermediate to advanced',` |
| 87 | `    criteria: ['Chooses a sound approach', 'Produces correct, readable code', 'Reasons through edge cases', 'Explains complexity'],` |
| 88 | `    outcome: 'A clear view of technical depth, implementation, and reasoning.',` |
| 89 | `  },` |
| 90 | `  {` |
| 91 | `    label: 'Review & Wrap-up',` |
| 92 | `    shortLabel: 'Wrap-up',` |
| 93 | `    offset: 35,` |
| 94 | `    end: 45,` |
| 95 | `    duration: 10,` |
| 96 | `    objective: 'Evaluate overall understanding and bring the interview to a clear close.',` |
| 97 | `    topics: [` |
| 98 | `      { title: 'Follow-up technical questions', detail: 'Clarify or extend earlier technical answers.' },` |
| 99 | `      { title: 'Trade-off discussions', detail: 'Reflect on alternatives and constraints.' },` |
| 100 | `      { title: 'Candidate questions', detail: 'Leave room for questions about the role.' },` |
| 101 | `      { title: 'Final discussion', detail: 'Summarize key points and outstanding context.' },` |
| 102 | `      { title: 'Interview completion', detail: 'Close the session and confirm next steps.' },` |
| 103 | `    ],` |
| 104 | `    focusTopicIndexes: { 10: [1, 2, 4], 20: [0, 1, 2, 4] },` |
| 105 | `    questionTypes: ['Targeted follow-ups', 'Trade-off and reflection prompts', 'Candidate Q&A'],` |
| 106 | `    skills: ['Reflection', 'Reasoning', 'Professional communication'],` |
| 107 | `    difficulty: 'Consolidation',` |
| 108 | `    criteria: ['Responds consistently to follow-ups', 'Recognizes trade-offs', 'Closes with clear, relevant questions'],` |
| 109 | `    outcome: 'A complete discussion with space for candidate questions and closure.',` |
| 110 | `  },` |
| 111 | `];` |
| 112 | `` |
| 113 | `function getPhaseDurations(durationMinutes: number) {` |
| 114 | `  const duration = INTERVIEW_DURATION_OPTIONS.find((option) =&gt; option === durationMinutes) ?? 45;` |
| 115 | `  const weights = phaseDefinitions.map((phase) =&gt; phase.duration);` |
| 116 | `  const exactDurations = weights.map((weight) =&gt; (weight * duration) / 45);` |
| 117 | `  const phaseDurations = exactDurations.map(Math.floor);` |
| 118 | `  const remainingMinutes = duration - phaseDurations.reduce((total, phase) =&gt; total + phase, 0);` |
| 119 | `  const largestRemainders = exactDurations` |
| 120 | `    .map((exact, index) =&gt; ({ index, fraction: exact - phaseDurations[index] }))` |
| 121 | `    .sort((left, right) =&gt; right.fraction - left.fraction \|\| left.index - right.index);` |
| 122 | `` |
| 123 | `  for (let index = 0; index &lt; remainingMinutes; index += 1) {` |
| 124 | `    phaseDurations[largestRemainders[index].index] += 1;` |
| 125 | `  }` |
| 126 | `` |
| 127 | `  return { duration, phaseDurations };` |
| 128 | `}` |
| 129 | `` |
| 130 | `function buildInterviewPlan(durationMinutes: number): InterviewPlanPhase[] {` |
| 131 | `  const { duration, phaseDurations } = getPhaseDurations(durationMinutes);` |
| 132 | `  let offset = 0;` |
| 133 | `` |
| 134 | `  return phaseDefinitions.map((phase, index) =&gt; {` |
| 135 | `    const phaseDuration = phaseDurations[index];` |
| 136 | `    const topicIndexes = phase.focusTopicIndexes?.[duration];` |
| 137 | `    const plannedPhase = {` |
| 138 | `      ...phase,` |
| 139 | `      topics: topicIndexes` |
| 140 | `        ? phase.topics.filter((_, topicIndex) =&gt; topicIndexes.includes(topicIndex))` |
| 141 | `        : phase.topics,` |
| 142 | `      offset,` |
| 143 | `      duration: phaseDuration,` |
| 144 | `      end: offset + phaseDuration,` |
| 145 | `    };` |
| 146 | `    offset += phaseDuration;` |
| 147 | `    return plannedPhase;` |
| 148 | `  });` |
| 149 | `}` |
| 150 | `` |
| 151 | `type InterviewPlanPanelProps = {` |
| 152 | `  interviewTitle: string;` |
| 153 | `  questionStyle?: Interview['question_style'];` |
| 154 | `  durationMinutes: number;` |
| 155 | `  interviewStatus: Interview['status'];` |
| 156 | `  elapsedSeconds: number;` |
| 157 | `  remainingSeconds: number;` |
| 158 | `};` |
| 159 | `` |
| 160 | `function formatClock(seconds: number) {` |
| 161 | `  const minutes = Math.floor(seconds / 60);` |
| 162 | `  const remainder = seconds % 60;` |
| 163 | `  return `${minutes}:${remainder.toString().padStart(2, '0')}`;` |
| 164 | `}` |
| 165 | `` |
| 166 | `function getPhaseState(` |
| 167 | `  phase: InterviewPlanPhase,` |
| 168 | `  interviewStatus: Interview['status'],` |
| 169 | `  elapsedMinutes: number` |
| 170 | `) {` |
| 171 | `  if (interviewStatus === 'completed' \|\| (interviewStatus === 'in_progress' && elapsedMinutes &gt;= phase.end)) {` |
| 172 | `    return 'complete';` |
| 173 | `  }` |
| 174 | `  if (interviewStatus === 'in_progress' && elapsedMinutes &gt;= phase.offset && elapsedMinutes &lt; phase.end) {` |
| 175 | `    return 'active';` |
| 176 | `  }` |
| 177 | `  return 'upcoming';` |
| 178 | `}` |
| 179 | `` |
| 180 | `export function InterviewPlanPanel({` |
| 181 | `  interviewTitle,` |
| 182 | `  questionStyle,` |
| 183 | `  durationMinutes,` |
| 184 | `  interviewStatus,` |
| 185 | `  elapsedSeconds,` |
| 186 | `  remainingSeconds,` |
| 187 | `}: InterviewPlanPanelProps) {` |
| 188 | `  const { duration } = getPhaseDurations(durationMinutes);` |
| 189 | `  const interviewPlan = buildInterviewPlan(duration);` |
| 190 | `  const elapsedMinutes = elapsedSeconds / 60;` |
| 191 | `  const activePhaseIndex = interviewPlan.findIndex(` |
| 192 | `    (phase) =&gt; interviewStatus === 'in_progress' && elapsedMinutes &gt;= phase.offset && elapsedMinutes &lt; phase.end` |
| 193 | `  );` |
| 194 | `  const expandedPhaseIndex = activePhaseIndex &gt;= 0` |
| 195 | `    ? activePhaseIndex` |
| 196 | `    : interviewStatus === 'in_progress' && elapsedMinutes &gt;= duration` |
| 197 | `      ? interviewPlan.length - 1` |
| 198 | `      : 0;` |
| 199 | `  const formatLabel = {` |
| 200 | `    mixed: 'Mixed · conversational + coding',` |
| 201 | `    technical: 'Technical · concepts + coding',` |
| 202 | `    behavioral: 'Behavioral · experience focused',` |
| 203 | `  }[questionStyle ?? 'mixed'];` |
| 204 | `` |
| 205 | `  const overview = [` |
| 206 | `    { label: 'Role', value: interviewTitle \|\| 'Software Engineer' },` |
| 207 | `    { label: 'Duration', value: `${duration} minutes` },` |
| 208 | `    { label: 'Difficulty', value: 'Progressive' },` |
| 209 | `    { label: 'Format', value: formatLabel },` |
| 210 | `    { label: 'Questions', value: 'Adaptive, not fixed' },` |
| 211 | `  ];` |
| 212 | `` |
| 213 | `  return (` |
| 214 | `    &lt;section` |
| 215 | `      aria-labelledby="interview-plan-title"` |
| 216 | `      className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-background"` |
| 217 | `    &gt;` |
| 218 | `      &lt;div className="shrink-0 space-y-3 border-b border-border p-4"&gt;` |
| 219 | `        &lt;div className="flex items-start justify-between gap-3"&gt;` |
| 220 | `          &lt;div className="min-w-0"&gt;` |
| 221 | `            &lt;p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary"&gt;{duration}-minute structure&lt;/p&gt;` |
| 222 | `            &lt;h2 id="interview-plan-title" className="mt-1 text-lg font-semibold"&gt;Detailed interview plan&lt;/h2&gt;` |
| 223 | `            &lt;p className="mt-1 text-sm text-muted-foreground"&gt;` |
| 224 | `              Review the phases, topics, and evaluation focus before you begin.` |
| 225 | `            &lt;/p&gt;` |
| 226 | `          &lt;/div&gt;` |
| 227 | `          &lt;div className="shrink-0 rounded-lg border border-border bg-muted/40 px-3 py-2 text-right"&gt;` |
| 228 | `            &lt;p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground"&gt;` |
| 229 | `              {interviewStatus === 'in_progress' ? 'Time remaining' : 'Total duration'}` |
| 230 | `            &lt;/p&gt;` |
| 231 | `            &lt;p className="mt-0.5 flex items-center justify-end gap-1.5 text-sm font-semibold tabular-nums"&gt;` |
| 232 | `              &lt;Clock3 className="h-3.5 w-3.5 text-primary" /&gt;` |
| 233 | `              {interviewStatus === 'in_progress'` |
| 234 | `                ? formatClock(remainingSeconds)` |
| 235 | `                : formatClock(duration * 60)}` |
| 236 | `            &lt;/p&gt;` |
| 237 | `          &lt;/div&gt;` |
| 238 | `        &lt;/div&gt;` |
| 239 | `` |
| 240 | `        &lt;div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"&gt;` |
| 241 | `          {overview.map((item) =&gt; (` |
| 242 | `            &lt;div key={item.label} className="min-w-0 rounded-lg border border-border/70 bg-muted/20 px-3 py-2"&gt;` |
| 243 | `              &lt;p className="text-[11px] font-medium text-muted-foreground"&gt;{item.label}&lt;/p&gt;` |
| 244 | `              &lt;p className="mt-0.5 truncate text-xs font-semibold" title={item.value}&gt;{item.value}&lt;/p&gt;` |
| 245 | `            &lt;/div&gt;` |
| 246 | `          ))}` |
| 247 | `        &lt;/div&gt;` |
| 248 | `` |
| 249 | `        &lt;div className="flex items-start gap-2 rounded-lg bg-primary/5 px-3 py-2.5 text-sm"&gt;` |
| 250 | `          &lt;ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-primary" /&gt;` |
| 251 | `          &lt;p&gt;` |
| 252 | `            &lt;span className="font-semibold"&gt;Objectives: &lt;/span&gt;` |
| 253 | `            assess communication, practical experience, technical reasoning, and problem-solving.` |
| 254 | `          &lt;/p&gt;` |
| 255 | `        &lt;/div&gt;` |
| 256 | `` |
| 257 | `        &lt;ol aria-label="Interview phase sequence" className="grid grid-cols-4 gap-2"&gt;` |
| 258 | `          {interviewPlan.map((phase, index) =&gt; {` |
| 259 | `            const state = getPhaseState(phase, interviewStatus, elapsedMinutes);` |
| 260 | `            return (` |
| 261 | `              &lt;li key={phase.label} className="min-w-0"&gt;` |
| 262 | `                &lt;div className="flex items-center gap-1.5"&gt;` |
| 263 | `                  &lt;span` |
| 264 | `                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${` |
| 265 | `                      state === 'complete'` |
| 266 | `                        ? 'border-primary bg-primary text-primary-foreground'` |
| 267 | `                        : state === 'active'` |
| 268 | `                          ? 'border-primary bg-primary/10 text-primary'` |
| 269 | `                          : 'border-border bg-background text-muted-foreground'` |
| 270 | `                    }`}` |
| 271 | `                  &gt;` |
| 272 | `                    {state === 'complete' ? &lt;CheckCircle2 className="h-4 w-4" /&gt; : index + 1}` |
| 273 | `                  &lt;/span&gt;` |
| 274 | `                  &lt;span className={`h-px flex-1 ${index &lt; interviewPlan.length - 1 ? 'bg-border' : 'hidden'}`} /&gt;` |
| 275 | `                &lt;/div&gt;` |
| 276 | `                &lt;p className={`mt-1 truncate text-[11px] ${state === 'active' ? 'font-semibold text-primary' : 'text-muted-foreground'}`}&gt;` |
| 277 | `                  &lt;span className="hidden sm:inline"&gt;{phase.shortLabel}&lt;/span&gt;` |
| 278 | `                  &lt;span className="sm:hidden"&gt;Phase {index + 1}&lt;/span&gt;` |
| 279 | `                &lt;/p&gt;` |
| 280 | `              &lt;/li&gt;` |
| 281 | `            );` |
| 282 | `          })}` |
| 283 | `        &lt;/ol&gt;` |
| 284 | `      &lt;/div&gt;` |
| 285 | `` |
| 286 | `      &lt;div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4"&gt;` |
| 287 | `        {interviewPlan.map((phase, index) =&gt; {` |
| 288 | `          const state = getPhaseState(phase, interviewStatus, elapsedMinutes);` |
| 289 | `          const isExpanded = index === expandedPhaseIndex;` |
| 290 | `          return (` |
| 291 | `            &lt;details` |
| 292 | `              key={phase.label}` |
| 293 | `              open={isExpanded}` |
| 294 | `              className={`group rounded-lg border bg-background ${` |
| 295 | `                state === 'active' ? 'border-primary/50 ring-1 ring-primary/10' : 'border-border'` |
| 296 | `              }`}` |
| 297 | `            &gt;` |
| 298 | `              &lt;summary className="flex cursor-pointer list-none items-start justify-between gap-3 p-3 [&::-webkit-details-marker]:hidden"&gt;` |
| 299 | `                &lt;div className="flex min-w-0 items-start gap-2.5"&gt;` |
| 300 | `                  {state === 'complete' ? (` |
| 301 | `                    &lt;CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /&gt;` |
| 302 | `                  ) : state === 'active' ? (` |
| 303 | `                    &lt;span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" /&gt;` |
| 304 | `                  ) : (` |
| 305 | `                    &lt;Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" /&gt;` |
| 306 | `                  )}` |
| 307 | `                  &lt;div className="min-w-0"&gt;` |
| 308 | `                    &lt;div className="flex flex-wrap items-center gap-x-2 gap-y-1"&gt;` |
| 309 | `                      &lt;span className="text-sm font-semibold"&gt;Phase {index + 1}: {phase.label}&lt;/span&gt;` |
| 310 | `                      {state === 'active' && (` |
| 311 | `                        &lt;span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary"&gt;Current phase&lt;/span&gt;` |
| 312 | `                      )}` |
| 313 | `                      {state === 'complete' && (` |
| 314 | `                        &lt;span className="text-[10px] font-medium text-muted-foreground"&gt;Complete&lt;/span&gt;` |
| 315 | `                      )}` |
| 316 | `                    &lt;/div&gt;` |
| 317 | `                    &lt;p className="mt-1 text-xs leading-relaxed text-muted-foreground"&gt;{phase.objective}&lt;/p&gt;` |
| 318 | `                  &lt;/div&gt;` |
| 319 | `                &lt;/div&gt;` |
| 320 | `                &lt;div className="flex shrink-0 items-center gap-2"&gt;` |
| 321 | `                  &lt;span className="rounded-full border border-border px-2 py-1 text-[11px] font-medium text-muted-foreground"&gt;` |
| 322 | `                    {phase.duration} min` |
| 323 | `                  &lt;/span&gt;` |
| 324 | `                  &lt;ChevronDown className="mt-0.5 h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" /&gt;` |
| 325 | `                &lt;/div&gt;` |
| 326 | `              &lt;/summary&gt;` |
| 327 | `` |
| 328 | `              &lt;div className="space-y-3 border-t border-border px-3 pb-3 pt-3"&gt;` |
| 329 | `                &lt;section&gt;` |
| 330 | `                  &lt;h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"&gt;Topics and subtopics&lt;/h3&gt;` |
| 331 | `                  &lt;ul className="mt-2 grid gap-2 sm:grid-cols-2"&gt;` |
| 332 | `                    {phase.topics.map((topic) =&gt; (` |
| 333 | `                      &lt;li key={topic.title} className="rounded-md bg-muted/35 px-2.5 py-2"&gt;` |
| 334 | `                        &lt;p className="text-xs font-medium"&gt;{topic.title}&lt;/p&gt;` |
| 335 | `                        &lt;p className="mt-0.5 text-xs leading-relaxed text-muted-foreground"&gt;{topic.detail}&lt;/p&gt;` |
| 336 | `                      &lt;/li&gt;` |
| 337 | `                    ))}` |
| 338 | `                  &lt;/ul&gt;` |
| 339 | `                &lt;/section&gt;` |
| 340 | `` |
| 341 | `                &lt;div className="grid gap-3 sm:grid-cols-2"&gt;` |
| 342 | `                  &lt;section&gt;` |
| 343 | `                    &lt;h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"&gt;Expected question types&lt;/h3&gt;` |
| 344 | `                    &lt;ul className="mt-1.5 space-y-1"&gt;` |
| 345 | `                      {phase.questionTypes.map((item) =&gt; (` |
| 346 | `                        &lt;li key={item} className="text-xs leading-relaxed text-muted-foreground"&gt;` |
| 347 | `                          &lt;span aria-hidden="true"&gt;- &lt;/span&gt;{item}` |
| 348 | `                        &lt;/li&gt;` |
| 349 | `                      ))}` |
| 350 | `                    &lt;/ul&gt;` |
| 351 | `                  &lt;/section&gt;` |
| 352 | `                  &lt;section&gt;` |
| 353 | `                    &lt;h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"&gt;Skills evaluated&lt;/h3&gt;` |
| 354 | `                    &lt;ul className="mt-1.5 space-y-1"&gt;` |
| 355 | `                      {phase.skills.map((item) =&gt; (` |
| 356 | `                        &lt;li key={item} className="text-xs leading-relaxed text-muted-foreground"&gt;` |
| 357 | `                          &lt;span aria-hidden="true"&gt;- &lt;/span&gt;{item}` |
| 358 | `                        &lt;/li&gt;` |
| 359 | `                      ))}` |
| 360 | `                    &lt;/ul&gt;` |
| 361 | `                  &lt;/section&gt;` |
| 362 | `                &lt;/div&gt;` |
| 363 | `` |
| 364 | `                &lt;section className="rounded-md border border-border/70 px-3 py-2.5"&gt;` |
| 365 | `                  &lt;div className="flex flex-wrap items-center justify-between gap-2"&gt;` |
| 366 | `                    &lt;h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"&gt;Evaluation criteria&lt;/h3&gt;` |
| 367 | `                    &lt;span className="rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground"&gt;` |
| 368 | `                      Difficulty: {phase.difficulty}` |
| 369 | `                    &lt;/span&gt;` |
| 370 | `                  &lt;/div&gt;` |
| 371 | `                  &lt;ul className="mt-1.5 grid gap-x-4 gap-y-1 sm:grid-cols-2"&gt;` |
| 372 | `                    {phase.criteria.map((item) =&gt; (` |
| 373 | `                      &lt;li key={item} className="text-xs leading-relaxed text-muted-foreground"&gt;` |
| 374 | `                        &lt;span aria-hidden="true"&gt;- &lt;/span&gt;{item}` |
| 375 | `                      &lt;/li&gt;` |
| 376 | `                    ))}` |
| 377 | `                  &lt;/ul&gt;` |
| 378 | `                  &lt;p className="mt-2 border-t border-border/70 pt-2 text-xs leading-relaxed"&gt;` |
| 379 | `                    &lt;span className="font-semibold"&gt;Expected outcome: &lt;/span&gt;` |
| 380 | `                    &lt;span className="text-muted-foreground"&gt;{phase.outcome}&lt;/span&gt;` |
| 381 | `                  &lt;/p&gt;` |
| 382 | `                &lt;/section&gt;` |
| 383 | `              &lt;/div&gt;` |
| 384 | `            &lt;/details&gt;` |
| 385 | `          );` |
| 386 | `        })}` |
| 387 | `      &lt;/div&gt;` |
| 388 | `    &lt;/section&gt;` |
| 389 | `  );` |
| 390 | `}` |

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
