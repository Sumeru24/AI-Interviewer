# File: `frontend/app/dashboard/page.tsx`

## 1. File Path

- Repository path: `frontend/app/dashboard/page.tsx`
- Source file line count: 732

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useState } from 'react';` |
| 2 | `import { useQuery } from '@tanstack/react-query';` |
| 3 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 4 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 5 | `import { Button } from '@/components/ui/button';` |
| 6 | `import { Badge } from '@/components/ui/badge';` |
| 7 | `import { Alert, AlertDescription } from '@/components/ui/alert';` |
| 8 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 9 | `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';` |
| 10 | `import { Collapsible, CollapsibleContent, CollapsibleHeader } from '@/components/ui/collapsible';` |
| 11 | `import { AlertCircle, ArrowRight, BarChart3, CheckCircle2, ChevronDown, Clock, FileText, MessageSquare, Target, TrendingUp } from 'lucide-react';` |
| 12 | `import Link from 'next/link';` |
| 13 | `import { resumesApi, Resume as ResumeRecord } from '@/lib/api/resumes';` |
| 14 | `import { interviewsApi, Interview, InterviewReportEnvelope } from '@/lib/api/interviews';` |
| 15 | `import { format } from 'date-fns';` |
| 16 | `import { SkillAveragesCard } from '@/components/analytics/skill-averages-card';` |
| 17 | `import { SkillProgressionChart } from '@/components/analytics/skill-progression-chart';` |
| 18 | `import { InterviewSkillCard } from '@/components/analytics/interview-skill-card';` |
| 19 | `import { SkillComparison } from '@/components/analytics/skill-comparison';` |
| 20 | `import { Checkbox } from '@/components/ui/checkbox';` |
| 21 | `import { Label } from '@/components/ui/label';` |
| 22 | `import { CareerReadinessCard } from '@/components/dashboard/career-readiness-card';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 26 | Function/export | `DashboardPage` |
| 704 | Function/export | `InterviewSkillBreakdown` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useState } from 'react';` |
| 4 | `import { useQuery } from '@tanstack/react-query';` |
| 5 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 6 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 7 | `import { Button } from '@/components/ui/button';` |
| 8 | `import { Badge } from '@/components/ui/badge';` |
| 9 | `import { Alert, AlertDescription } from '@/components/ui/alert';` |
| 10 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 11 | `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';` |
| 12 | `import { Collapsible, CollapsibleContent, CollapsibleHeader } from '@/components/ui/collapsible';` |
| 13 | `import { AlertCircle, ArrowRight, BarChart3, CheckCircle2, ChevronDown, Clock, FileText, MessageSquare, Target, TrendingUp } from 'lucide-react';` |
| 14 | `import Link from 'next/link';` |
| 15 | `import { resumesApi, Resume as ResumeRecord } from '@/lib/api/resumes';` |
| 16 | `import { interviewsApi, Interview, InterviewReportEnvelope } from '@/lib/api/interviews';` |
| 17 | `import { format } from 'date-fns';` |
| 18 | `import { SkillAveragesCard } from '@/components/analytics/skill-averages-card';` |
| 19 | `import { SkillProgressionChart } from '@/components/analytics/skill-progression-chart';` |
| 20 | `import { InterviewSkillCard } from '@/components/analytics/interview-skill-card';` |
| 21 | `import { SkillComparison } from '@/components/analytics/skill-comparison';` |
| 22 | `import { Checkbox } from '@/components/ui/checkbox';` |
| 23 | `import { Label } from '@/components/ui/label';` |
| 24 | `import { CareerReadinessCard } from '@/components/dashboard/career-readiness-card';` |
| 25 | `` |
| 26 | `export default function DashboardPage() {` |
| 27 | `  const { user } = useAuthStore();` |
| 28 | `  const [isStatsOpen, setIsStatsOpen] = useState(false); // Collapsed by default` |
| 29 | `  const [selectedInterviewIds, setSelectedInterviewIds] = useState&lt;number[]&gt;([]);` |
| 30 | `  const [now, setNow] = useState&lt;number \| null&gt;(null);` |
| 31 | `` |
| 32 | `  useEffect(() =&gt; {` |
| 33 | `    const timer = window.setTimeout(() =&gt; setNow(Date.now()), 0);` |
| 34 | `    return () =&gt; window.clearTimeout(timer);` |
| 35 | `  }, []);` |
| 36 | `` |
| 37 | `  const {` |
| 38 | `    data: resumes,` |
| 39 | `    isLoading: resumesLoading,` |
| 40 | `    isError: resumesError,` |
| 41 | `    refetch: refetchResumes,` |
| 42 | `  } = useQuery&lt;ResumeRecord[]&gt;({` |
| 43 | `    queryKey: ['resumes'],` |
| 44 | `    queryFn: () =&gt; resumesApi.list(),` |
| 45 | `  });` |
| 46 | `` |
| 47 | `  const {` |
| 48 | `    data: interviews,` |
| 49 | `    isLoading: interviewsLoading,` |
| 50 | `    isError: interviewsError,` |
| 51 | `    refetch: refetchInterviews,` |
| 52 | `  } = useQuery&lt;Interview[]&gt;({` |
| 53 | `    queryKey: ['interviews'],` |
| 54 | `    queryFn: () =&gt; interviewsApi.list(),` |
| 55 | `  });` |
| 56 | `` |
| 57 | `  const completedInterviews = (interviews ?? [])` |
| 58 | `    .filter((interview) =&gt; interview.status === 'completed')` |
| 59 | `    .sort((a, b) =&gt; {` |
| 60 | `      const aDate = Date.parse(a.completed_at \|\| a.created_at);` |
| 61 | `      const bDate = Date.parse(b.completed_at \|\| b.created_at);` |
| 62 | `      return bDate - aDate;` |
| 63 | `    });` |
| 64 | `  const inProgressInterviews = interviews?.filter((interview) =&gt; interview.status === 'in_progress') \|\| [];` |
| 65 | `  const latestCompletedInterview = completedInterviews[0];` |
| 66 | `  const recentInterviews = [...(interviews ?? [])]` |
| 67 | `    .sort((a, b) =&gt; Date.parse(b.created_at) - Date.parse(a.created_at))` |
| 68 | `    .slice(0, 5);` |
| 69 | `` |
| 70 | `  const {` |
| 71 | `    data: latestReport,` |
| 72 | `    isLoading: reportLoading,` |
| 73 | `    error: reportError,` |
| 74 | `    refetch: refetchLatestReport,` |
| 75 | `  } = useQuery&lt;InterviewReportEnvelope&gt;({` |
| 76 | `    queryKey: ['interview-report', latestCompletedInterview?.id],` |
| 77 | `    queryFn: () =&gt; interviewsApi.getReport(latestCompletedInterview!.id),` |
| 78 | `    enabled: Boolean(latestCompletedInterview),` |
| 79 | `    staleTime: 30_000,` |
| 80 | `    refetchInterval: (query) =&gt;` |
| 81 | `      query.state.data?.status === 'generating' ? 3000 : false,` |
| 82 | `  });` |
| 83 | `` |
| 84 | `  const {` |
| 85 | `    data: skillProgression,` |
| 86 | `    isLoading: progressionLoading,` |
| 87 | `    isError: progressionError,` |
| 88 | `    refetch: refetchProgression,` |
| 89 | `  } = useQuery({` |
| 90 | `    queryKey: ['skill-progression'],` |
| 91 | `    queryFn: () =&gt; interviewsApi.getSkillProgression(),` |
| 92 | `    enabled: completedInterviews.length &gt; 0,` |
| 93 | `  });` |
| 94 | `` |
| 95 | `  const {` |
| 96 | `    data: skillAverages,` |
| 97 | `    isLoading: averagesLoading,` |
| 98 | `    isError: averagesError,` |
| 99 | `    refetch: refetchAverages,` |
| 100 | `  } = useQuery({` |
| 101 | `    queryKey: ['skill-averages'],` |
| 102 | `    queryFn: () =&gt; interviewsApi.getSkillAverages(),` |
| 103 | `    enabled: completedInterviews.length &gt; 0,` |
| 104 | `  });` |
| 105 | `` |
| 106 | `  const { data: skillComparison, isLoading: comparisonLoading } = useQuery({` |
| 107 | `    queryKey: ['skill-comparison', selectedInterviewIds],` |
| 108 | `    queryFn: () =&gt; interviewsApi.compareSkillInterviews(selectedInterviewIds),` |
| 109 | `    enabled: selectedInterviewIds.length &gt;= 2,` |
| 110 | `  });` |
| 111 | `` |
| 112 | `  const totalTurns = interviews?.reduce((sum, i) =&gt; sum + i.turn_count, 0) \|\| 0;` |
| 113 | `  const avgTurns = interviews && interviews.length &gt; 0 ` |
| 114 | `    ? Math.round(totalTurns / interviews.length) ` |
| 115 | `    : 0;` |
| 116 | `` |
| 117 | `  const scoredInterviews = completedInterviews` |
| 118 | `    .map((interview) =&gt; ({` |
| 119 | `      interview,` |
| 120 | `      score: interview.feedback?.overall_score,` |
| 121 | `      date: Date.parse(interview.completed_at \|\| interview.created_at),` |
| 122 | `    }))` |
| 123 | `    .filter(` |
| 124 | `      (item): item is { interview: Interview; score: number; date: number } =&gt;` |
| 125 | `        typeof item.score === 'number' && Number.isFinite(item.score) && Number.isFinite(item.date)` |
| 126 | `    )` |
| 127 | `    .sort((a, b) =&gt; a.date - b.date);` |
| 128 | `  const avgScore = scoredInterviews.length &gt; 0` |
| 129 | `    ? scoredInterviews.reduce((sum, item) =&gt; sum + item.score, 0) / scoredInterviews.length` |
| 130 | `    : null;` |
| 131 | `  const scoreChange = scoredInterviews.length &gt; 1` |
| 132 | `    ? Math.round((scoredInterviews[scoredInterviews.length - 1].score - scoredInterviews[0].score) * 100)` |
| 133 | `    : null;` |
| 134 | `` |
| 135 | `  const practiceMinutes = completedInterviews.reduce((total, interview) =&gt; {` |
| 136 | `    if (!interview.started_at \|\| !interview.completed_at) return total;` |
| 137 | `    const startedAt = Date.parse(interview.started_at);` |
| 138 | `    const completedAt = Date.parse(interview.completed_at);` |
| 139 | `    if (!Number.isFinite(startedAt) \|\| !Number.isFinite(completedAt) \|\| completedAt &lt; startedAt) {` |
| 140 | `      return total;` |
| 141 | `    }` |
| 142 | `    return total + (completedAt - startedAt) / 60_000;` |
| 143 | `  }, 0);` |
| 144 | `  const hasTimedSessions = completedInterviews.some(` |
| 145 | `    (interview) =&gt; interview.started_at && interview.completed_at` |
| 146 | `      && Date.parse(interview.completed_at) &gt;= Date.parse(interview.started_at)` |
| 147 | `  );` |
| 148 | `  const practiceTime = practiceMinutes &gt;= 60` |
| 149 | `    ? `${(practiceMinutes / 60).toFixed(1)} h`` |
| 150 | `    : hasTimedSessions` |
| 151 | `      ? `${Math.round(practiceMinutes)} min`` |
| 152 | `      : '—';` |
| 153 | `` |
| 154 | `  const activePracticeWeeks = now === null ? 0 : new Set(` |
| 155 | `    completedInterviews` |
| 156 | `      .map((interview) =&gt; Date.parse(interview.completed_at \|\| interview.created_at))` |
| 157 | `      .filter((date) =&gt; Number.isFinite(date) && date &lt;= now && now - date &lt; 28 * 24 * 60 * 60 * 1000)` |
| 158 | `      .map((date) =&gt; Math.floor((now - date) / (7 * 24 * 60 * 60 * 1000)))` |
| 159 | `  ).size;` |
| 160 | `` |
| 161 | `  // Stats for collapsible section` |
| 162 | `  const stats = [` |
| 163 | `    {` |
| 164 | `      title: 'Total Interviews',` |
| 165 | `      value: interviewsError ? '—' : interviews?.length \|\| 0,` |
| 166 | `      icon: MessageSquare,` |
| 167 | `      description: 'All time',` |
| 168 | `    },` |
| 169 | `    {` |
| 170 | `      title: 'Completed',` |
| 171 | `      value: interviewsError ? '—' : completedInterviews.length,` |
| 172 | `      icon: CheckCircle2,` |
| 173 | `      description: 'Finished interviews',` |
| 174 | `    },` |
| 175 | `    {` |
| 176 | `      title: 'In Progress',` |
| 177 | `      value: interviewsError ? '—' : inProgressInterviews.length,` |
| 178 | `      icon: Clock,` |
| 179 | `      description: 'Active sessions',` |
| 180 | `    },` |
| 181 | `    {` |
| 182 | `      title: 'Average Score',` |
| 183 | `      value: avgScore === null ? '—' : `${Math.round(avgScore * 100)}%`,` |
| 184 | `      icon: Target,` |
| 185 | `      description: 'Based on completed',` |
| 186 | `    },` |
| 187 | `    {` |
| 188 | `      title: 'Total Turns',` |
| 189 | `      value: interviewsError ? '—' : totalTurns,` |
| 190 | `      icon: TrendingUp,` |
| 191 | `      description: 'Conversation turns',` |
| 192 | `    },` |
| 193 | `    {` |
| 194 | `      title: 'Avg Turns',` |
| 195 | `      value: interviewsError ? '—' : avgTurns,` |
| 196 | `      icon: BarChart3,` |
| 197 | `      description: 'Per interview',` |
| 198 | `    },` |
| 199 | `  ];` |
| 200 | `` |
| 201 | `  const performanceMetrics = [` |
| 202 | `    {` |
| 203 | `      label: 'Completed rounds',` |
| 204 | `      value: interviewsLoading ? null : interviewsError ? '—' : completedInterviews.length.toString(),` |
| 205 | `      detail: interviewsError ? 'Interview history unavailable' : 'Practice interviews',` |
| 206 | `    },` |
| 207 | `    {` |
| 208 | `      label: 'Average score',` |
| 209 | `      value: interviewsLoading ? null : interviewsError \|\| avgScore === null ? '—' : `${Math.round(avgScore * 100)}%`,` |
| 210 | `      detail: interviewsError ? 'Interview history unavailable' : scoredInterviews.length ? `${scoredInterviews.length} scored rounds` : 'No scored rounds yet',` |
| 211 | `    },` |
| 212 | `    {` |
| 213 | `      label: 'Improvement',` |
| 214 | `      value: interviewsLoading ? null : interviewsError \|\| scoreChange === null ? '—' : `${scoreChange &gt; 0 ? '+' : ''}${scoreChange} pp`,` |
| 215 | `      detail: interviewsError ? 'Interview history unavailable' : scoredInterviews.length &gt; 1 ? 'Percentage-point change, first to latest' : 'Needs two scored rounds',` |
| 216 | `    },` |
| 217 | `    {` |
| 218 | `      label: 'Practice time',` |
| 219 | `      value: interviewsLoading ? null : interviewsError ? '—' : practiceTime,` |
| 220 | `      detail: interviewsError ? 'Interview history unavailable' : hasTimedSessions ? 'From recorded session times' : 'Timing not available yet',` |
| 221 | `    },` |
| 222 | `    {` |
| 223 | `      label: 'Consistency',` |
| 224 | `      value: interviewsLoading ? null : interviewsError ? '—' : `${activePracticeWeeks} / 4`,` |
| 225 | `      detail: interviewsError ? 'Interview history unavailable' : 'Active weeks in the last 28 days',` |
| 226 | `    },` |
| 227 | `  ];` |
| 228 | `` |
| 229 | `  const toggleInterviewSelection = (interviewId: number) =&gt; {` |
| 230 | `    setSelectedInterviewIds(prev =&gt; {` |
| 231 | `      if (prev.includes(interviewId)) {` |
| 232 | `        return prev.filter(id =&gt; id !== interviewId);` |
| 233 | `      } else {` |
| 234 | `        if (prev.length &gt;= 3) {` |
| 235 | `          return prev.slice(1).concat(interviewId);` |
| 236 | `        }` |
| 237 | `        return [...prev, interviewId];` |
| 238 | `      }` |
| 239 | `    });` |
| 240 | `  };` |
| 241 | `` |
| 242 | `  const clearSelection = () =&gt; {` |
| 243 | `    setSelectedInterviewIds([]);` |
| 244 | `  };` |
| 245 | `` |
| 246 | `  return (` |
| 247 | `    &lt;div className="mx-auto max-w-7xl p-6 md:p-10 space-y-8"&gt;` |
| 248 | `      &lt;div className="relative mb-8 overflow-hidden rounded-[28px] border border-border bg-[#172219] px-7 py-8 text-white md:px-9"&gt;` |
| 249 | `        &lt;div className="aesthetic-grid absolute inset-0 opacity-30" /&gt;` |
| 250 | `        &lt;div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end"&gt;` |
| 251 | `          &lt;div&gt;` |
| 252 | `            &lt;p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300"&gt;Candidate workspace&lt;/p&gt;` |
| 253 | `            &lt;h1 className="enter-up text-3xl font-semibold tracking-tight md:text-5xl"&gt;` |
| 254 | `              Welcome back, {user?.full_name?.split(' ')[0] \|\| 'User'}!` |
| 255 | `            &lt;/h1&gt;` |
| 256 | `            &lt;p className="mt-3 text-sm text-white/65 md:text-base"&gt;` |
| 257 | `              A little focused practice today can make your next interview feel more familiar.` |
| 258 | `            &lt;/p&gt;` |
| 259 | `            {user?.email && (` |
| 260 | `              &lt;p className="mt-2 text-xs text-white/45"&gt;{user.email}&lt;/p&gt;` |
| 261 | `            )}` |
| 262 | `          &lt;/div&gt;` |
| 263 | `          &lt;div className="w-full rounded-2xl border border-white/10 bg-white/[.06] p-4 md:w-[270px]"&gt;` |
| 264 | `            &lt;p className="text-xs font-medium text-white/55"&gt;YOUR NEXT STEP&lt;/p&gt;` |
| 265 | `            &lt;p className="mt-2 text-sm font-semibold text-white"&gt;Start a practice round&lt;/p&gt;` |
| 266 | `            &lt;p className="mt-1 text-xs leading-5 text-white/55"&gt;Choose a role and build momentum with one focused session.&lt;/p&gt;` |
| 267 | `            &lt;Button className="mt-4 w-full bg-white text-[#172219] hover:bg-white/90" asChild&gt;` |
| 268 | `              &lt;Link href="/dashboard/interviews"&gt;` |
| 269 | `                Start practicing` |
| 270 | `                &lt;ArrowRight className="h-4 w-4" /&gt;` |
| 271 | `              &lt;/Link&gt;` |
| 272 | `            &lt;/Button&gt;` |
| 273 | `            &lt;Button` |
| 274 | `              variant="ghost"` |
| 275 | `              className="mt-1 w-full text-white/80 hover:bg-white/10 hover:text-white"` |
| 276 | `              asChild` |
| 277 | `            &gt;` |
| 278 | `              &lt;Link href="/resumes"&gt;` |
| 279 | `                &lt;FileText className="h-4 w-4" /&gt;` |
| 280 | `                {resumesError` |
| 281 | `                  ? 'Open resume library'` |
| 282 | `                  : resumesLoading` |
| 283 | `                    ? 'Resume library'` |
| 284 | `                    : `${resumes?.length ?? 0} ${resumes?.length === 1 ? 'resume' : 'resumes'} · Manage`}` |
| 285 | `              &lt;/Link&gt;` |
| 286 | `            &lt;/Button&gt;` |
| 287 | `          &lt;/div&gt;` |
| 288 | `        &lt;/div&gt;` |
| 289 | `      &lt;/div&gt;` |
| 290 | `` |
| 291 | `      {(interviewsError \|\| resumesError) && (` |
| 292 | `        &lt;div className="grid gap-3 md:grid-cols-2"&gt;` |
| 293 | `          {interviewsError && (` |
| 294 | `            &lt;Alert variant="destructive"&gt;` |
| 295 | `              &lt;AlertDescription className="flex items-center justify-between gap-3"&gt;` |
| 296 | `                &lt;span&gt;Interview history couldn’t be loaded.&lt;/span&gt;` |
| 297 | `                &lt;Button size="sm" variant="outline" onClick={() =&gt; void refetchInterviews()}&gt;Retry&lt;/Button&gt;` |
| 298 | `              &lt;/AlertDescription&gt;` |
| 299 | `            &lt;/Alert&gt;` |
| 300 | `          )}` |
| 301 | `          {resumesError && (` |
| 302 | `            &lt;Alert variant="destructive"&gt;` |
| 303 | `              &lt;AlertDescription className="flex items-center justify-between gap-3"&gt;` |
| 304 | `                &lt;span&gt;Resume information couldn’t be loaded.&lt;/span&gt;` |
| 305 | `                &lt;Button size="sm" variant="outline" onClick={() =&gt; void refetchResumes()}&gt;Retry&lt;/Button&gt;` |
| 306 | `              &lt;/AlertDescription&gt;` |
| 307 | `            &lt;/Alert&gt;` |
| 308 | `          )}` |
| 309 | `        &lt;/div&gt;` |
| 310 | `      )}` |
| 311 | `` |
| 312 | `      &lt;Card className="border-border/80 shadow-sm"&gt;` |
| 313 | `        &lt;CardHeader className="pb-4"&gt;` |
| 314 | `          &lt;CardTitle className="text-lg tracking-tight"&gt;Performance overview&lt;/CardTitle&gt;` |
| 315 | `          &lt;CardDescription&gt;` |
| 316 | `            Calculated from completed interviews and recorded session times. A dash means there isn’t enough data yet.` |
| 317 | `          &lt;/CardDescription&gt;` |
| 318 | `        &lt;/CardHeader&gt;` |
| 319 | `        &lt;CardContent&gt;` |
| 320 | `          &lt;div className="grid grid-cols-2 gap-y-5 md:grid-cols-3 lg:grid-cols-5"&gt;` |
| 321 | `            {performanceMetrics.map((metric, index) =&gt; (` |
| 322 | `              &lt;div` |
| 323 | `                key={metric.label}` |
| 324 | `                className={`px-1 md:px-4 ${index &gt; 0 ? 'lg:border-l lg:border-border/70' : ''}`}` |
| 325 | `              &gt;` |
| 326 | `                &lt;p className="text-xs font-medium text-muted-foreground"&gt;{metric.label}&lt;/p&gt;` |
| 327 | `                {metric.value === null ? (` |
| 328 | `                  &lt;Skeleton className="mt-2 h-8 w-20" /&gt;` |
| 329 | `                ) : (` |
| 330 | `                  &lt;p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums"&gt;{metric.value}&lt;/p&gt;` |
| 331 | `                )}` |
| 332 | `                &lt;p className="mt-1 text-xs leading-5 text-muted-foreground"&gt;{metric.detail}&lt;/p&gt;` |
| 333 | `              &lt;/div&gt;` |
| 334 | `            ))}` |
| 335 | `          &lt;/div&gt;` |
| 336 | `        &lt;/CardContent&gt;` |
| 337 | `      &lt;/Card&gt;` |
| 338 | `` |
| 339 | `      &lt;CareerReadinessCard` |
| 340 | `        interview={latestCompletedInterview}` |
| 341 | `        report={latestReport}` |
| 342 | `        isLoading={interviewsLoading \|\| (Boolean(latestCompletedInterview) && reportLoading)}` |
| 343 | `        error={reportError instanceof Error ? reportError : null}` |
| 344 | `        historyError={interviewsError}` |
| 345 | `        onRetry={() =&gt; void refetchLatestReport()}` |
| 346 | `        onRetryHistory={() =&gt; void refetchInterviews()}` |
| 347 | `      /&gt;` |
| 348 | `` |
| 349 | `      {/* Collapsible Detailed Stats Section */}` |
| 350 | `      &lt;Collapsible open={isStatsOpen} onOpenChange={setIsStatsOpen}&gt;` |
| 351 | `        &lt;CollapsibleHeader className="group cursor-pointer flex items-center justify-between p-4 rounded-lg hover:bg-muted/50 transition-colors"&gt;` |
| 352 | `          &lt;span className="text-lg font-semibold"&gt;Detailed Statistics&lt;/span&gt;` |
| 353 | `          &lt;ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${isStatsOpen ? 'rotate-180' : ''}`} /&gt;` |
| 354 | `        &lt;/CollapsibleHeader&gt;` |
| 355 | `        &lt;CollapsibleContent className="pt-4"&gt;` |
| 356 | `          &lt;div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"&gt;` |
| 357 | `            {stats.map((stat) =&gt; {` |
| 358 | `              const Icon = stat.icon;` |
| 359 | `              return (` |
| 360 | `                &lt;Card key={stat.title}&gt;` |
| 361 | `                  &lt;CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"&gt;` |
| 362 | `                    &lt;CardTitle className="text-sm font-medium"&gt;{stat.title}&lt;/CardTitle&gt;` |
| 363 | `                    &lt;Icon className="h-4 w-4 text-muted-foreground" /&gt;` |
| 364 | `                  &lt;/CardHeader&gt;` |
| 365 | `                  &lt;CardContent&gt;` |
| 366 | `                    {interviewsLoading ? (` |
| 367 | `                      &lt;Skeleton className="h-8 w-20" /&gt;` |
| 368 | `                    ) : (` |
| 369 | `                      &lt;&gt;` |
| 370 | `                        &lt;div className="text-2xl font-bold"&gt;{stat.value}&lt;/div&gt;` |
| 371 | `                        &lt;p className="text-xs text-muted-foreground mt-1"&gt;` |
| 372 | `                          {stat.description}` |
| 373 | `                        &lt;/p&gt;` |
| 374 | `                      &lt;/&gt;` |
| 375 | `                    )}` |
| 376 | `                  &lt;/CardContent&gt;` |
| 377 | `                &lt;/Card&gt;` |
| 378 | `              );` |
| 379 | `            })}` |
| 380 | `          &lt;/div&gt;` |
| 381 | `        &lt;/CollapsibleContent&gt;` |
| 382 | `      &lt;/Collapsible&gt;` |
| 383 | `` |
| 384 | `      &lt;Card className="border-border/80 shadow-sm"&gt;` |
| 385 | `        &lt;CardHeader className="flex flex-row items-start justify-between gap-4"&gt;` |
| 386 | `          &lt;div&gt;` |
| 387 | `            &lt;CardTitle className="text-lg tracking-tight"&gt;Interview history&lt;/CardTitle&gt;` |
| 388 | `            &lt;CardDescription className="mt-1"&gt;Review recent rounds and open any session for detailed feedback.&lt;/CardDescription&gt;` |
| 389 | `          &lt;/div&gt;` |
| 390 | `          &lt;Button variant="outline" size="sm" className="shrink-0" asChild&gt;` |
| 391 | `            &lt;Link href="/dashboard/interviews"&gt;View all &lt;ArrowRight className="h-4 w-4" /&gt;&lt;/Link&gt;` |
| 392 | `          &lt;/Button&gt;` |
| 393 | `        &lt;/CardHeader&gt;` |
| 394 | `        &lt;CardContent&gt;` |
| 395 | `          {interviewsLoading ? (` |
| 396 | `            &lt;div className="space-y-3"&gt;` |
| 397 | `              {[0, 1, 2].map((item) =&gt; &lt;Skeleton key={item} className="h-[76px] w-full rounded-xl" /&gt;)}` |
| 398 | `            &lt;/div&gt;` |
| 399 | `          ) : interviewsError ? (` |
| 400 | `            &lt;Alert variant="destructive"&gt;` |
| 401 | `              &lt;AlertDescription className="flex flex-wrap items-center justify-between gap-3"&gt;` |
| 402 | `                &lt;span&gt;Interview history is temporarily unavailable.&lt;/span&gt;` |
| 403 | `                &lt;Button size="sm" variant="outline" onClick={() =&gt; void refetchInterviews()}&gt;Retry&lt;/Button&gt;` |
| 404 | `              &lt;/AlertDescription&gt;` |
| 405 | `            &lt;/Alert&gt;` |
| 406 | `          ) : recentInterviews.length &gt; 0 ? (` |
| 407 | `            &lt;div className="divide-y divide-border/70"&gt;` |
| 408 | `              {recentInterviews.map((interview) =&gt; {` |
| 409 | `                const interviewDate = interview.completed_at \|\| interview.created_at;` |
| 410 | `                const score = interview.feedback?.overall_score;` |
| 411 | `                const statusLabel = interview.status.replaceAll('_', ' ');` |
| 412 | `                const statusClass = interview.status === 'completed'` |
| 413 | `                  ? 'border-primary/20 bg-primary/10 text-primary'` |
| 414 | `                  : interview.status === 'in_progress'` |
| 415 | `                    ? 'border-amber-500/20 bg-amber-500/10 text-amber-700'` |
| 416 | `                    : 'border-border bg-muted/50 text-muted-foreground';` |
| 417 | `` |
| 418 | `                return (` |
| 419 | `                  &lt;Link` |
| 420 | `                    key={interview.id}` |
| 421 | `                    href={`/dashboard/interviews/${interview.id}`}` |
| 422 | `                    className="group grid gap-3 py-4 transition-colors first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"` |
| 423 | `                  &gt;` |
| 424 | `                    &lt;div className="min-w-0"&gt;` |
| 425 | `                      &lt;p className="truncate text-sm font-semibold group-hover:text-primary"&gt;{interview.title}&lt;/p&gt;` |
| 426 | `                      &lt;p className="mt-1 text-xs capitalize text-muted-foreground"&gt;` |
| 427 | `                        {interview.question_style \|\| 'mixed'} interview · {interview.turn_count} turns` |
| 428 | `                      &lt;/p&gt;` |
| 429 | `                    &lt;/div&gt;` |
| 430 | `                    &lt;time dateTime={interviewDate} className="text-xs text-muted-foreground"&gt;` |
| 431 | `                      {format(new Date(interviewDate), 'MMM d, yyyy')}` |
| 432 | `                    &lt;/time&gt;` |
| 433 | `                    &lt;div className="flex items-center justify-between gap-3 sm:justify-end"&gt;` |
| 434 | `                      &lt;span className="min-w-10 text-right text-sm font-medium tabular-nums"&gt;` |
| 435 | `                        {typeof score === 'number' && Number.isFinite(score) ? `${Math.round(score * 100)}%` : '—'}` |
| 436 | `                      &lt;/span&gt;` |
| 437 | `                      &lt;Badge variant="outline" className={`capitalize ${statusClass}`}&gt;{statusLabel}&lt;/Badge&gt;` |
| 438 | `                      &lt;ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" /&gt;` |
| 439 | `                    &lt;/div&gt;` |
| 440 | `                  &lt;/Link&gt;` |
| 441 | `                );` |
| 442 | `              })}` |
| 443 | `            &lt;/div&gt;` |
| 444 | `          ) : (` |
| 445 | `            &lt;div className="rounded-2xl border border-dashed border-border bg-muted/25 px-5 py-8 text-center"&gt;` |
| 446 | `              &lt;MessageSquare className="mx-auto h-7 w-7 text-muted-foreground/70" /&gt;` |
| 447 | `              &lt;p className="mt-3 font-medium"&gt;No interviews yet&lt;/p&gt;` |
| 448 | `              &lt;p className="mt-1 text-sm text-muted-foreground"&gt;Your completed practice sessions will appear here.&lt;/p&gt;` |
| 449 | `              &lt;Button className="mt-4" asChild&gt;` |
| 450 | `                &lt;Link href="/dashboard/interviews"&gt;Start your first interview&lt;/Link&gt;` |
| 451 | `              &lt;/Button&gt;` |
| 452 | `            &lt;/div&gt;` |
| 453 | `          )}` |
| 454 | `        &lt;/CardContent&gt;` |
| 455 | `      &lt;/Card&gt;` |
| 456 | `` |
| 457 | `      {/* Skill Analytics Section - Charts */}` |
| 458 | `      &lt;div className="space-y-6 mt-8"&gt;` |
| 459 | `        &lt;div&gt;` |
| 460 | `          &lt;h2 className="text-2xl font-bold tracking-tight"&gt;Skill Analytics&lt;/h2&gt;` |
| 461 | `          &lt;p className="text-muted-foreground mt-1"&gt;` |
| 462 | `            Track your performance and skill progression` |
| 463 | `          &lt;/p&gt;` |
| 464 | `        &lt;/div&gt;` |
| 465 | `        ` |
| 466 | `        {interviewsLoading ? (` |
| 467 | `          &lt;Card&gt;` |
| 468 | `            &lt;CardContent className="space-y-3 p-6"&gt;` |
| 469 | `              &lt;Skeleton className="h-6 w-48" /&gt;` |
| 470 | `              &lt;Skeleton className="h-4 w-full" /&gt;` |
| 471 | `              &lt;Skeleton className="h-4 w-4/5" /&gt;` |
| 472 | `            &lt;/CardContent&gt;` |
| 473 | `          &lt;/Card&gt;` |
| 474 | `        ) : interviewsError ? null : completedInterviews.length === 0 ? (` |
| 475 | `          &lt;Card&gt;` |
| 476 | `            &lt;CardContent className="p-12 text-center"&gt;` |
| 477 | `              &lt;BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" /&gt;` |
| 478 | `              &lt;h3 className="text-lg font-semibold mb-2"&gt;No completed interviews yet&lt;/h3&gt;` |
| 479 | `              &lt;p className="text-muted-foreground mb-4"&gt;` |
| 480 | `                Complete an interview to see your skill analytics and progression charts.` |
| 481 | `              &lt;/p&gt;` |
| 482 | `              &lt;Button asChild&gt;` |
| 483 | `                &lt;Link href="/dashboard/interviews"&gt;` |
| 484 | `                  Start an Interview` |
| 485 | `                &lt;/Link&gt;` |
| 486 | `              &lt;/Button&gt;` |
| 487 | `            &lt;/CardContent&gt;` |
| 488 | `          &lt;/Card&gt;` |
| 489 | `        ) : (` |
| 490 | `        &lt;div className="space-y-6"&gt;` |
| 491 | `          {(averagesError \|\| progressionError) && (` |
| 492 | `            &lt;Alert variant="destructive"&gt;` |
| 493 | `              &lt;AlertDescription className="flex flex-wrap items-center justify-between gap-3"&gt;` |
| 494 | `                &lt;span&gt;Some skill analytics couldn’t be loaded.&lt;/span&gt;` |
| 495 | `                &lt;Button` |
| 496 | `                  size="sm"` |
| 497 | `                  variant="outline"` |
| 498 | `                  onClick={() =&gt; {` |
| 499 | `                    void refetchAverages();` |
| 500 | `                    void refetchProgression();` |
| 501 | `                  }}` |
| 502 | `                &gt;` |
| 503 | `                  Retry analytics` |
| 504 | `                &lt;/Button&gt;` |
| 505 | `              &lt;/AlertDescription&gt;` |
| 506 | `            &lt;/Alert&gt;` |
| 507 | `          )}` |
| 508 | `` |
| 509 | `          &lt;Tabs defaultValue="overview" className="space-y-4"&gt;` |
| 510 | `            &lt;TabsList&gt;` |
| 511 | `              &lt;TabsTrigger value="overview"&gt;Overview&lt;/TabsTrigger&gt;` |
| 512 | `              &lt;TabsTrigger value="progression"&gt;Progression&lt;/TabsTrigger&gt;` |
| 513 | `              &lt;TabsTrigger value="comparison"&gt;Comparison&lt;/TabsTrigger&gt;` |
| 514 | `              &lt;TabsTrigger value="interviews"&gt;Interviews&lt;/TabsTrigger&gt;` |
| 515 | `            &lt;/TabsList&gt;` |
| 516 | `` |
| 517 | `            {/* Overview Tab */}` |
| 518 | `            &lt;TabsContent value="overview" className="space-y-6"&gt;` |
| 519 | `              {/* Skill Averages */}` |
| 520 | `              {averagesLoading ? (` |
| 521 | `                &lt;Card&gt;` |
| 522 | `                  &lt;CardContent className="p-6"&gt;` |
| 523 | `                    &lt;Skeleton className="h-64 w-full" /&gt;` |
| 524 | `                  &lt;/CardContent&gt;` |
| 525 | `                &lt;/Card&gt;` |
| 526 | `              ) : skillAverages ? (` |
| 527 | `                &lt;SkillAveragesCard` |
| 528 | `                  averages={skillAverages}` |
| 529 | `                  title="Average Skill Scores"` |
| 530 | `                  description="Your average performance across all completed interviews"` |
| 531 | `                /&gt;` |
| 532 | `              ) : averagesError ? null : (` |
| 533 | `                &lt;Card&gt;` |
| 534 | `                  &lt;CardContent className="p-6 text-center text-muted-foreground"&gt;` |
| 535 | `                    &lt;AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" /&gt;` |
| 536 | `                    &lt;p&gt;No skill data available yet. Complete an interview to see your skill scores.&lt;/p&gt;` |
| 537 | `                  &lt;/CardContent&gt;` |
| 538 | `                &lt;/Card&gt;` |
| 539 | `              )}` |
| 540 | `` |
| 541 | `              {/* Skill Progression Chart */}` |
| 542 | `              {progressionLoading ? (` |
| 543 | `                &lt;Card&gt;` |
| 544 | `                  &lt;CardContent className="p-6"&gt;` |
| 545 | `                    &lt;Skeleton className="h-96 w-full" /&gt;` |
| 546 | `                  &lt;/CardContent&gt;` |
| 547 | `                &lt;/Card&gt;` |
| 548 | `              ) : skillProgression && (` |
| 549 | `                Object.values(skillProgression).some(skill =&gt; skill.length &gt; 0) ? (` |
| 550 | `                  &lt;SkillProgressionChart` |
| 551 | `                    data={skillProgression}` |
| 552 | `                    title="Skill Progression Over Time"` |
| 553 | `                    description="Track how your skills improve across interviews"` |
| 554 | `                  /&gt;` |
| 555 | `                ) : (` |
| 556 | `                  &lt;Card&gt;` |
| 557 | `                    &lt;CardContent className="p-6 text-center text-muted-foreground"&gt;` |
| 558 | `                      &lt;TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" /&gt;` |
| 559 | `                      &lt;p&gt;Complete more interviews to see progression over time.&lt;/p&gt;` |
| 560 | `                    &lt;/CardContent&gt;` |
| 561 | `                  &lt;/Card&gt;` |
| 562 | `                )` |
| 563 | `              )}` |
| 564 | `            &lt;/TabsContent&gt;` |
| 565 | `` |
| 566 | `            {/* Progression Tab */}` |
| 567 | `            &lt;TabsContent value="progression" className="space-y-6"&gt;` |
| 568 | `              {progressionLoading ? (` |
| 569 | `                &lt;Card&gt;` |
| 570 | `                  &lt;CardContent className="p-6"&gt;` |
| 571 | `                    &lt;Skeleton className="h-96 w-full" /&gt;` |
| 572 | `                  &lt;/CardContent&gt;` |
| 573 | `                &lt;/Card&gt;` |
| 574 | `              ) : skillProgression && (` |
| 575 | `                Object.values(skillProgression).some(skill =&gt; skill.length &gt; 0) ? (` |
| 576 | `                  &lt;SkillProgressionChart` |
| 577 | `                    data={skillProgression}` |
| 578 | `                    title="Skill Progression Over Time"` |
| 579 | `                    description="Track how your skills improve across interviews"` |
| 580 | `                  /&gt;` |
| 581 | `                ) : (` |
| 582 | `                  &lt;Card&gt;` |
| 583 | `                    &lt;CardContent className="p-6 text-center text-muted-foreground"&gt;` |
| 584 | `                      &lt;TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" /&gt;` |
| 585 | `                      &lt;p&gt;Complete more interviews to see progression over time.&lt;/p&gt;` |
| 586 | `                    &lt;/CardContent&gt;` |
| 587 | `                  &lt;/Card&gt;` |
| 588 | `                )` |
| 589 | `              )}` |
| 590 | `            &lt;/TabsContent&gt;` |
| 591 | `` |
| 592 | `            {/* Comparison Tab */}` |
| 593 | `            &lt;TabsContent value="comparison" className="space-y-6"&gt;` |
| 594 | `              &lt;Card&gt;` |
| 595 | `                &lt;CardHeader&gt;` |
| 596 | `                  &lt;CardTitle&gt;Compare Interviews&lt;/CardTitle&gt;` |
| 597 | `                  &lt;CardDescription&gt;` |
| 598 | `                    Select 2-3 completed interviews to compare skill scores` |
| 599 | `                  &lt;/CardDescription&gt;` |
| 600 | `                &lt;/CardHeader&gt;` |
| 601 | `                &lt;CardContent className="space-y-4"&gt;` |
| 602 | `                  {completedInterviews.length === 0 ? (` |
| 603 | `                    &lt;p className="text-sm text-muted-foreground text-center py-4"&gt;` |
| 604 | `                      No completed interviews to compare.` |
| 605 | `                    &lt;/p&gt;` |
| 606 | `                  ) : (` |
| 607 | `                    &lt;&gt;` |
| 608 | `                      &lt;div className="max-h-64 overflow-y-auto space-y-2 border rounded-lg p-4"&gt;` |
| 609 | `                        {completedInterviews.map((interview) =&gt; (` |
| 610 | `                          &lt;div key={interview.id} className="flex items-center space-x-2"&gt;` |
| 611 | `                            &lt;Checkbox` |
| 612 | `                              id={`interview-${interview.id}`}` |
| 613 | `                              checked={selectedInterviewIds.includes(interview.id)}` |
| 614 | `                              onCheckedChange={() =&gt; toggleInterviewSelection(interview.id)}` |
| 615 | `                              disabled={!selectedInterviewIds.includes(interview.id) && selectedInterviewIds.length &gt;= 3}` |
| 616 | `                            /&gt;` |
| 617 | `                            &lt;Label` |
| 618 | `                              htmlFor={`interview-${interview.id}`}` |
| 619 | `                              className="flex-1 cursor-pointer flex items-center justify-between"` |
| 620 | `                            &gt;` |
| 621 | `                              &lt;span className="font-medium"&gt;{interview.title}&lt;/span&gt;` |
| 622 | `                              &lt;span className="text-sm text-muted-foreground"&gt;` |
| 623 | `                                {interview.completed_at ` |
| 624 | `                                  ? format(new Date(interview.completed_at), 'MMM d, yyyy')` |
| 625 | `                                  : format(new Date(interview.created_at), 'MMM d, yyyy')}` |
| 626 | `                              &lt;/span&gt;` |
| 627 | `                            &lt;/Label&gt;` |
| 628 | `                          &lt;/div&gt;` |
| 629 | `                        ))}` |
| 630 | `                      &lt;/div&gt;` |
| 631 | `                      ` |
| 632 | `                      {selectedInterviewIds.length &gt; 0 && (` |
| 633 | `                        &lt;div className="flex items-center justify-between"&gt;` |
| 634 | `                          &lt;p className="text-sm text-muted-foreground"&gt;` |
| 635 | `                            {selectedInterviewIds.length} interview(s) selected` |
| 636 | `                          &lt;/p&gt;` |
| 637 | `                          &lt;Button variant="outline" size="sm" onClick={clearSelection}&gt;` |
| 638 | `                            Clear Selection` |
| 639 | `                          &lt;/Button&gt;` |
| 640 | `                        &lt;/div&gt;` |
| 641 | `                      )}` |
| 642 | `` |
| 643 | `                      {selectedInterviewIds.length &lt; 2 && (` |
| 644 | `                        &lt;div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg dark:bg-yellow-950 dark:border-yellow-900"&gt;` |
| 645 | `                          &lt;p className="text-sm text-yellow-800 dark:text-yellow-200"&gt;` |
| 646 | `                            Select at least 2 interviews to compare.` |
| 647 | `                          &lt;/p&gt;` |
| 648 | `                        &lt;/div&gt;` |
| 649 | `                      )}` |
| 650 | `                    &lt;/&gt;` |
| 651 | `                  )}` |
| 652 | `                &lt;/CardContent&gt;` |
| 653 | `              &lt;/Card&gt;` |
| 654 | `` |
| 655 | `              {comparisonLoading ? (` |
| 656 | `                &lt;Card&gt;` |
| 657 | `                  &lt;CardContent className="p-6"&gt;` |
| 658 | `                    &lt;Skeleton className="h-96 w-full" /&gt;` |
| 659 | `                  &lt;/CardContent&gt;` |
| 660 | `                &lt;/Card&gt;` |
| 661 | `              ) : skillComparison && selectedInterviewIds.length &gt;= 2 ? (` |
| 662 | `                &lt;SkillComparison` |
| 663 | `                  comparison={skillComparison}` |
| 664 | `                  title="Interview Skill Comparison"` |
| 665 | `                  description="Compare your performance across selected interviews"` |
| 666 | `                /&gt;` |
| 667 | `              ) : selectedInterviewIds.length &gt;= 2 ? (` |
| 668 | `                &lt;Card&gt;` |
| 669 | `                  &lt;CardContent className="p-6 text-center text-muted-foreground"&gt;` |
| 670 | `                    &lt;AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" /&gt;` |
| 671 | `                    &lt;p&gt;Loading comparison data...&lt;/p&gt;` |
| 672 | `                  &lt;/CardContent&gt;` |
| 673 | `                &lt;/Card&gt;` |
| 674 | `              ) : null}` |
| 675 | `            &lt;/TabsContent&gt;` |
| 676 | `` |
| 677 | `            {/* Individual Interviews Tab */}` |
| 678 | `            &lt;TabsContent value="interviews" className="space-y-6"&gt;` |
| 679 | `              {completedInterviews.length === 0 ? (` |
| 680 | `                &lt;Card&gt;` |
| 681 | `                  &lt;CardContent className="p-12 text-center"&gt;` |
| 682 | `                    &lt;MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" /&gt;` |
| 683 | `                    &lt;h3 className="text-lg font-semibold mb-2"&gt;No completed interviews&lt;/h3&gt;` |
| 684 | `                    &lt;p className="text-muted-foreground"&gt;` |
| 685 | `                      Complete an interview to see detailed skill breakdowns` |
| 686 | `                    &lt;/p&gt;` |
| 687 | `                  &lt;/CardContent&gt;` |
| 688 | `                &lt;/Card&gt;` |
| 689 | `              ) : (` |
| 690 | `                completedInterviews.map((interview) =&gt; (` |
| 691 | `                  &lt;InterviewSkillBreakdown key={interview.id} interviewId={interview.id} /&gt;` |
| 692 | `                ))` |
| 693 | `              )}` |
| 694 | `            &lt;/TabsContent&gt;` |
| 695 | `          &lt;/Tabs&gt;` |
| 696 | `        &lt;/div&gt;` |
| 697 | `        )}` |
| 698 | `      &lt;/div&gt;` |
| 699 | `    &lt;/div&gt;` |
| 700 | `  );` |
| 701 | `}` |
| 702 | `` |
| 703 | `// Component to fetch and display individual interview skill breakdown` |
| 704 | `function InterviewSkillBreakdown({ interviewId }: { interviewId: number }) {` |
| 705 | `  const { data: skillBreakdown, isLoading } = useQuery({` |
| 706 | `    queryKey: ['interview-skills', interviewId],` |
| 707 | `    queryFn: () =&gt; interviewsApi.getInterviewSkills(interviewId),` |
| 708 | `  });` |
| 709 | `` |
| 710 | `  if (isLoading) {` |
| 711 | `    return (` |
| 712 | `      &lt;Card&gt;` |
| 713 | `        &lt;CardContent className="p-6"&gt;` |
| 714 | `          &lt;Skeleton className="h-64 w-full" /&gt;` |
| 715 | `        &lt;/CardContent&gt;` |
| 716 | `      &lt;/Card&gt;` |
| 717 | `    );` |
| 718 | `  }` |
| 719 | `` |
| 720 | `  if (!skillBreakdown) {` |
| 721 | `    return (` |
| 722 | `      &lt;Card&gt;` |
| 723 | `        &lt;CardContent className="p-6 text-center text-muted-foreground"&gt;` |
| 724 | `          &lt;AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" /&gt;` |
| 725 | `          &lt;p&gt;Skill breakdown not available for this interview.&lt;/p&gt;` |
| 726 | `        &lt;/CardContent&gt;` |
| 727 | `      &lt;/Card&gt;` |
| 728 | `    );` |
| 729 | `  }` |
| 730 | `` |
| 731 | `  return &lt;InterviewSkillCard breakdown={skillBreakdown} /&gt;;` |
| 732 | `}` |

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
