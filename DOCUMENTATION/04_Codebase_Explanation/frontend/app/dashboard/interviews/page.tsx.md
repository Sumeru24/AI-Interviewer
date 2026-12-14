# File: `frontend/app/dashboard/interviews/page.tsx`

## 1. File Path

- Repository path: `frontend/app/dashboard/interviews/page.tsx`
- Source file line count: 397

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useState } from 'react';` |
| 2 | `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';` |
| 3 | `import Link from 'next/link';` |
| 4 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 5 | `import { Button } from '@/components/ui/button';` |
| 6 | `import { Badge } from '@/components/ui/badge';` |
| 7 | `import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';` |
| 8 | `import { Input } from '@/components/ui/input';` |
| 9 | `import { Label } from '@/components/ui/label';` |
| 10 | `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';` |
| 11 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 12 | `import { MessageSquare, Plus, Play, CheckCircle2, Clock, XCircle, Loader2, Trash2 } from 'lucide-react';` |
| 13 | `import { resumesApi } from '@/lib/api/resumes';` |
| 14 | `import { toast } from 'sonner';` |
| 15 | `import { format } from 'date-fns';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 26 | Function/export | `InterviewsPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useState } from 'react';` |
| 4 | `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';` |
| 5 | `import Link from 'next/link';` |
| 6 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 7 | `import { Button } from '@/components/ui/button';` |
| 8 | `import { Badge } from '@/components/ui/badge';` |
| 9 | `import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';` |
| 10 | `import { Input } from '@/components/ui/input';` |
| 11 | `import { Label } from '@/components/ui/label';` |
| 12 | `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';` |
| 13 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 14 | `import { MessageSquare, Plus, Play, CheckCircle2, Clock, XCircle, Loader2, Trash2 } from 'lucide-react';` |
| 15 | `import {` |
| 16 | `  INTERVIEW_DURATION_OPTIONS,` |
| 17 | `  interviewsApi,` |
| 18 | `  Interview,` |
| 19 | `  InterviewDuration,` |
| 20 | `  QuestionStyle,` |
| 21 | `} from '@/lib/api/interviews';` |
| 22 | `import { resumesApi } from '@/lib/api/resumes';` |
| 23 | `import { toast } from 'sonner';` |
| 24 | `import { format } from 'date-fns';` |
| 25 | `` |
| 26 | `export default function InterviewsPage() {` |
| 27 | `  const [isCreateOpen, setIsCreateOpen] = useState(false);` |
| 28 | `  const [newInterview, setNewInterview] = useState&lt;{` |
| 29 | `    title: string;` |
| 30 | `    resume_id: string;` |
| 31 | `    job_description: string;` |
| 32 | `    question_style: QuestionStyle;` |
| 33 | `    duration_minutes: InterviewDuration;` |
| 34 | `  }&gt;({` |
| 35 | `    title: '',` |
| 36 | `    resume_id: 'none',` |
| 37 | `    job_description: '',` |
| 38 | `    question_style: 'mixed',` |
| 39 | `    duration_minutes: 45,` |
| 40 | `  });` |
| 41 | `  const queryClient = useQueryClient();` |
| 42 | `` |
| 43 | `  // Fetch interviews` |
| 44 | `  const { data: interviews, isLoading } = useQuery&lt;Interview[]&gt;({` |
| 45 | `    queryKey: ['interviews'],` |
| 46 | `    queryFn: () =&gt; interviewsApi.list(),` |
| 47 | `  });` |
| 48 | `` |
| 49 | `  // Fetch resumes for dropdown` |
| 50 | `  const { data: resumes } = useQuery({` |
| 51 | `    queryKey: ['resumes'],` |
| 52 | `    queryFn: () =&gt; resumesApi.list(),` |
| 53 | `  });` |
| 54 | `` |
| 55 | `  // Create interview mutation` |
| 56 | `  const createMutation = useMutation({` |
| 57 | `    mutationFn: (data: {` |
| 58 | `      title: string;` |
| 59 | `      resume_id?: number;` |
| 60 | `      job_description?: string;` |
| 61 | `      question_style: QuestionStyle;` |
| 62 | `      duration_minutes: InterviewDuration;` |
| 63 | `    }) =&gt; interviewsApi.create(data),` |
| 64 | `    onSuccess: () =&gt; {` |
| 65 | `      toast.success('Interview created successfully!');` |
| 66 | `      queryClient.invalidateQueries({ queryKey: ['interviews'] });` |
| 67 | `      setIsCreateOpen(false);` |
| 68 | `      setNewInterview({` |
| 69 | `        title: '',` |
| 70 | `        resume_id: 'none',` |
| 71 | `        job_description: '',` |
| 72 | `        question_style: 'mixed',` |
| 73 | `        duration_minutes: 45,` |
| 74 | `      });` |
| 75 | `    },` |
| 76 | `    onError: (error: any) =&gt; {` |
| 77 | `      toast.error(error.message \|\| 'Failed to create interview');` |
| 78 | `    },` |
| 79 | `  });` |
| 80 | `` |
| 81 | `  // Delete interview mutation` |
| 82 | `  const deleteMutation = useMutation({` |
| 83 | `    mutationFn: (interviewId: number) =&gt; interviewsApi.delete(interviewId),` |
| 84 | `    onSuccess: () =&gt; {` |
| 85 | `      toast.success('Interview deleted successfully');` |
| 86 | `      queryClient.invalidateQueries({ queryKey: ['interviews'] });` |
| 87 | `    },` |
| 88 | `    onError: (error: any) =&gt; {` |
| 89 | `      toast.error(error.message \|\| 'Failed to delete interview');` |
| 90 | `    },` |
| 91 | `  });` |
| 92 | `` |
| 93 | `  const handleDelete = (interviewId: number, interviewTitle: string) =&gt; {` |
| 94 | `    if (confirm(`Are you sure you want to delete "${interviewTitle}"? This action cannot be undone.`)) {` |
| 95 | `      deleteMutation.mutate(interviewId);` |
| 96 | `    }` |
| 97 | `  };` |
| 98 | `` |
| 99 | `  const handleCreate = () =&gt; {` |
| 100 | `    if (!newInterview.title.trim()) {` |
| 101 | `      toast.error('Please enter an interview title');` |
| 102 | `      return;` |
| 103 | `    }` |
| 104 | `    createMutation.mutate({` |
| 105 | `      title: newInterview.title,` |
| 106 | `      resume_id: newInterview.resume_id && newInterview.resume_id !== 'none' ` |
| 107 | `        ? parseInt(newInterview.resume_id) ` |
| 108 | `        : undefined,` |
| 109 | `      job_description: newInterview.job_description.trim() \|\| undefined,` |
| 110 | `      question_style: newInterview.question_style,` |
| 111 | `      duration_minutes: newInterview.duration_minutes,` |
| 112 | `    });` |
| 113 | `  };` |
| 114 | `` |
| 115 | `  const getStatusBadge = (status: string) =&gt; {` |
| 116 | `    switch (status) {` |
| 117 | `      case 'completed':` |
| 118 | `        return (` |
| 119 | `          &lt;Badge variant="default" className="bg-green-500"&gt;` |
| 120 | `            &lt;CheckCircle2 className="mr-1 h-3 w-3" /&gt;` |
| 121 | `            Completed` |
| 122 | `          &lt;/Badge&gt;` |
| 123 | `        );` |
| 124 | `      case 'in_progress':` |
| 125 | `        return (` |
| 126 | `          &lt;Badge variant="secondary"&gt;` |
| 127 | `            &lt;Play className="mr-1 h-3 w-3" /&gt;` |
| 128 | `            In Progress` |
| 129 | `          &lt;/Badge&gt;` |
| 130 | `        );` |
| 131 | `      case 'pending':` |
| 132 | `        return (` |
| 133 | `          &lt;Badge variant="outline"&gt;` |
| 134 | `            &lt;Clock className="mr-1 h-3 w-3" /&gt;` |
| 135 | `            Pending` |
| 136 | `          &lt;/Badge&gt;` |
| 137 | `        );` |
| 138 | `      default:` |
| 139 | `        return (` |
| 140 | `          &lt;Badge variant="destructive"&gt;` |
| 141 | `            &lt;XCircle className="mr-1 h-3 w-3" /&gt;` |
| 142 | `            Cancelled` |
| 143 | `          &lt;/Badge&gt;` |
| 144 | `        );` |
| 145 | `    }` |
| 146 | `  };` |
| 147 | `` |
| 148 | `  return (` |
| 149 | `    &lt;div className="mx-auto max-w-7xl space-y-8 px-6 py-8 md:px-10 md:py-10"&gt;` |
| 150 | `      &lt;div className="relative overflow-hidden rounded-[26px] border border-[#263b2b] bg-[#1f2c21] p-6 text-white md:p-9"&gt;` |
| 151 | `        &lt;div className="aesthetic-grid absolute inset-0 opacity-25" /&gt;` |
| 152 | `        &lt;div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end"&gt;` |
| 153 | `          &lt;div className="max-w-2xl"&gt;` |
| 154 | `            &lt;p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-emerald-200"&gt;Your practice room&lt;/p&gt;` |
| 155 | `            &lt;h1 className="text-3xl font-semibold tracking-[-.04em] md:text-5xl"&gt;Interviews&lt;/h1&gt;` |
| 156 | `            &lt;p className="mt-3 text-sm leading-6 text-white/65 md:text-base"&gt;` |
| 157 | `              Work through realistic questions, live code, and adaptive follow-ups.` |
| 158 | `            &lt;/p&gt;` |
| 159 | `          &lt;/div&gt;` |
| 160 | `        &lt;Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}&gt;` |
| 161 | `          &lt;DialogTrigger asChild&gt;` |
| 162 | `            &lt;Button className="shrink-0 bg-white text-[#1f2c21] hover:bg-white/90"&gt;` |
| 163 | `              &lt;Plus className="mr-2 h-4 w-4" /&gt;` |
| 164 | `              New Interview` |
| 165 | `            &lt;/Button&gt;` |
| 166 | `          &lt;/DialogTrigger&gt;` |
| 167 | `          &lt;DialogContent&gt;` |
| 168 | `            &lt;DialogHeader&gt;` |
| 169 | `              &lt;DialogTitle&gt;Create New Interview&lt;/DialogTitle&gt;` |
| 170 | `              &lt;DialogDescription&gt;` |
| 171 | `                Start a new practice interview session` |
| 172 | `              &lt;/DialogDescription&gt;` |
| 173 | `            &lt;/DialogHeader&gt;` |
| 174 | `            &lt;div className="space-y-4"&gt;` |
| 175 | `              &lt;div className="space-y-2"&gt;` |
| 176 | `                &lt;Label htmlFor="title"&gt;Interview Title&lt;/Label&gt;` |
| 177 | `                &lt;Input` |
| 178 | `                  id="title"` |
| 179 | `                  placeholder="e.g., Software Engineer Practice"` |
| 180 | `                  value={newInterview.title}` |
| 181 | `                  onChange={(e) =&gt;` |
| 182 | `                    setNewInterview({ ...newInterview, title: e.target.value })` |
| 183 | `                  }` |
| 184 | `                /&gt;` |
| 185 | `              &lt;/div&gt;` |
| 186 | `              &lt;div className="space-y-2"&gt;` |
| 187 | `                &lt;Label htmlFor="resume"&gt;Resume (Optional)&lt;/Label&gt;` |
| 188 | `                &lt;Select` |
| 189 | `                  value={newInterview.resume_id}` |
| 190 | `                  onValueChange={(value) =&gt;` |
| 191 | `                    setNewInterview({ ...newInterview, resume_id: value })` |
| 192 | `                  }` |
| 193 | `                &gt;` |
| 194 | `                  &lt;SelectTrigger&gt;` |
| 195 | `                    &lt;SelectValue placeholder="Select a resume" /&gt;` |
| 196 | `                  &lt;/SelectTrigger&gt;` |
| 197 | `                  &lt;SelectContent&gt;` |
| 198 | `                    &lt;SelectItem value="none"&gt;No resume&lt;/SelectItem&gt;` |
| 199 | `                    {resumes?.map((resume) =&gt; (` |
| 200 | `                      &lt;SelectItem key={resume.id} value={resume.id.toString()}&gt;` |
| 201 | `                        {resume.file_name}` |
| 202 | `                      &lt;/SelectItem&gt;` |
| 203 | `                    ))}` |
| 204 | `                  &lt;/SelectContent&gt;` |
| 205 | `                &lt;/Select&gt;` |
| 206 | `              &lt;/div&gt;` |
| 207 | `              &lt;div className="space-y-2"&gt;` |
| 208 | `                &lt;Label htmlFor="duration_minutes"&gt;Interview Duration&lt;/Label&gt;` |
| 209 | `                &lt;Select` |
| 210 | `                  value={newInterview.duration_minutes.toString()}` |
| 211 | `                  onValueChange={(value) =&gt; {` |
| 212 | `                    const duration = INTERVIEW_DURATION_OPTIONS.find(` |
| 213 | `                      (option) =&gt; option.toString() === value` |
| 214 | `                    );` |
| 215 | `                    if (duration) {` |
| 216 | `                      setNewInterview({ ...newInterview, duration_minutes: duration });` |
| 217 | `                    }` |
| 218 | `                  }}` |
| 219 | `                &gt;` |
| 220 | `                  &lt;SelectTrigger id="duration_minutes"&gt;` |
| 221 | `                    &lt;SelectValue placeholder="Select interview duration" /&gt;` |
| 222 | `                  &lt;/SelectTrigger&gt;` |
| 223 | `                  &lt;SelectContent&gt;` |
| 224 | `                    {INTERVIEW_DURATION_OPTIONS.map((duration) =&gt; (` |
| 225 | `                      &lt;SelectItem key={duration} value={duration.toString()}&gt;` |
| 226 | `                        {duration} minutes` |
| 227 | `                      &lt;/SelectItem&gt;` |
| 228 | `                    ))}` |
| 229 | `                  &lt;/SelectContent&gt;` |
| 230 | `                &lt;/Select&gt;` |
| 231 | `                &lt;p className="text-xs text-muted-foreground"&gt;` |
| 232 | `                  The interview plan and time limit will match your selection.` |
| 233 | `                &lt;/p&gt;` |
| 234 | `              &lt;/div&gt;` |
| 235 | `              &lt;div className="space-y-2"&gt;` |
| 236 | `                &lt;Label htmlFor="question_style"&gt;Question Style&lt;/Label&gt;` |
| 237 | `                &lt;Select` |
| 238 | `                  value={newInterview.question_style}` |
| 239 | `                  onValueChange={(value) =&gt;` |
| 240 | `                    setNewInterview({` |
| 241 | `                      ...newInterview,` |
| 242 | `                      question_style: value as QuestionStyle,` |
| 243 | `                    })` |
| 244 | `                  }` |
| 245 | `                &gt;` |
| 246 | `                  &lt;SelectTrigger&gt;` |
| 247 | `                    &lt;SelectValue placeholder="Select question style" /&gt;` |
| 248 | `                  &lt;/SelectTrigger&gt;` |
| 249 | `                  &lt;SelectContent&gt;` |
| 250 | `                    &lt;SelectItem value="mixed"&gt;Mixed — technical + behavioral&lt;/SelectItem&gt;` |
| 251 | `                    &lt;SelectItem value="technical"&gt;Technical — concepts and knowledge&lt;/SelectItem&gt;` |
| 252 | `                    &lt;SelectItem value="behavioral"&gt;Behavioral — experience and resume&lt;/SelectItem&gt;` |
| 253 | `                  &lt;/SelectContent&gt;` |
| 254 | `                &lt;/Select&gt;` |
| 255 | `                &lt;p className="text-xs text-muted-foreground"&gt;` |
| 256 | `                  Technical questions are checked for correctness. Behavioral questions get open-ended feedback.` |
| 257 | `                &lt;/p&gt;` |
| 258 | `              &lt;/div&gt;` |
| 259 | `              &lt;div className="space-y-2"&gt;` |
| 260 | `                &lt;Label htmlFor="job_description"&gt;Job Description (Optional)&lt;/Label&gt;` |
| 261 | `                &lt;textarea` |
| 262 | `                  id="job_description"` |
| 263 | `                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"` |
| 264 | `                  placeholder="Paste the job description here. The AI will use this to ask relevant questions and provide appropriate coding exercises."` |
| 265 | `                  value={newInterview.job_description}` |
| 266 | `                  onChange={(e) =&gt;` |
| 267 | `                    setNewInterview({ ...newInterview, job_description: e.target.value })` |
| 268 | `                  }` |
| 269 | `                /&gt;` |
| 270 | `              &lt;/div&gt;` |
| 271 | `              &lt;Button` |
| 272 | `                onClick={handleCreate}` |
| 273 | `                disabled={createMutation.isPending}` |
| 274 | `                className="w-full"` |
| 275 | `              &gt;` |
| 276 | `                {createMutation.isPending ? (` |
| 277 | `                  &lt;&gt;` |
| 278 | `                    &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 279 | `                    Creating...` |
| 280 | `                  &lt;/&gt;` |
| 281 | `                ) : (` |
| 282 | `                  'Create Interview'` |
| 283 | `                )}` |
| 284 | `              &lt;/Button&gt;` |
| 285 | `            &lt;/div&gt;` |
| 286 | `          &lt;/DialogContent&gt;` |
| 287 | `        &lt;/Dialog&gt;` |
| 288 | `      &lt;/div&gt;` |
| 289 | `      &lt;/div&gt;` |
| 290 | `` |
| 291 | `      {isLoading ? (` |
| 292 | `        &lt;div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"&gt;` |
| 293 | `          {[1, 2, 3].map((i) =&gt; (` |
| 294 | `            &lt;Card key={i}&gt;` |
| 295 | `              &lt;CardHeader&gt;` |
| 296 | `                &lt;Skeleton className="h-5 w-3/4" /&gt;` |
| 297 | `                &lt;Skeleton className="h-4 w-1/2 mt-2" /&gt;` |
| 298 | `              &lt;/CardHeader&gt;` |
| 299 | `              &lt;CardContent&gt;` |
| 300 | `                &lt;Skeleton className="h-4 w-full" /&gt;` |
| 301 | `              &lt;/CardContent&gt;` |
| 302 | `            &lt;/Card&gt;` |
| 303 | `          ))}` |
| 304 | `        &lt;/div&gt;` |
| 305 | `      ) : interviews && interviews.length &gt; 0 ? (` |
| 306 | `        &lt;div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"&gt;` |
| 307 | `          {interviews.map((interview) =&gt; (` |
| 308 | `            &lt;Card` |
| 309 | `              key={interview.id}` |
| 310 | `              className="enter-up border-border/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg"` |
| 311 | `            &gt;` |
| 312 | `              &lt;CardHeader&gt;` |
| 313 | `                &lt;div className="flex items-start justify-between"&gt;` |
| 314 | `                  &lt;div className="flex items-center space-x-2 flex-1 min-w-0"&gt;` |
| 315 | `                    &lt;MessageSquare className="h-5 w-5 text-muted-foreground flex-shrink-0" /&gt;` |
| 316 | `                    &lt;CardTitle className="text-lg truncate"&gt;{interview.title}&lt;/CardTitle&gt;` |
| 317 | `                  &lt;/div&gt;` |
| 318 | `                  &lt;Button` |
| 319 | `                    variant="ghost"` |
| 320 | `                    size="sm"` |
| 321 | `                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive flex-shrink-0"` |
| 322 | `                    onClick={() =&gt; handleDelete(interview.id, interview.title)}` |
| 323 | `                    disabled={deleteMutation.isPending}` |
| 324 | `                    title="Delete interview"` |
| 325 | `                  &gt;` |
| 326 | `                    {deleteMutation.isPending ? (` |
| 327 | `                      &lt;Loader2 className="h-4 w-4 animate-spin" /&gt;` |
| 328 | `                    ) : (` |
| 329 | `                      &lt;Trash2 className="h-4 w-4" /&gt;` |
| 330 | `                    )}` |
| 331 | `                  &lt;/Button&gt;` |
| 332 | `                &lt;/div&gt;` |
| 333 | `                &lt;CardDescription&gt;` |
| 334 | `                  {format(new Date(interview.created_at), 'MMM d, yyyy')}` |
| 335 | `                &lt;/CardDescription&gt;` |
| 336 | `              &lt;/CardHeader&gt;` |
| 337 | `              &lt;CardContent className="space-y-4"&gt;` |
| 338 | `                &lt;div className="flex items-center justify-between"&gt;` |
| 339 | `                  {getStatusBadge(interview.status)}` |
| 340 | `                  &lt;span className="text-sm text-muted-foreground"&gt;` |
| 341 | `                    {interview.duration_minutes ?? 45} min · {interview.turn_count} turns` |
| 342 | `                  &lt;/span&gt;` |
| 343 | `                &lt;/div&gt;` |
| 344 | `                {interview.status === 'pending' && (` |
| 345 | `                  &lt;Button asChild className="w-full" size="sm"&gt;` |
| 346 | `                    &lt;Link href={`/dashboard/interviews/${interview.id}`}&gt;` |
| 347 | `                      &lt;Play className="mr-2 h-4 w-4" /&gt;` |
| 348 | `                      Start Interview` |
| 349 | `                    &lt;/Link&gt;` |
| 350 | `                  &lt;/Button&gt;` |
| 351 | `                )}` |
| 352 | `                {interview.status === 'in_progress' && (` |
| 353 | `                  &lt;Button asChild className="w-full" size="sm"&gt;` |
| 354 | `                    &lt;Link href={`/dashboard/interviews/${interview.id}`}&gt;` |
| 355 | `                      Continue Interview` |
| 356 | `                    &lt;/Link&gt;` |
| 357 | `                  &lt;/Button&gt;` |
| 358 | `                )}` |
| 359 | `                {interview.status === 'completed' && (` |
| 360 | `                  &lt;div className="space-y-2"&gt;` |
| 361 | `                    &lt;Button asChild variant="outline" className="w-full" size="sm"&gt;` |
| 362 | `                      &lt;Link href={`/dashboard/interviews/${interview.id}`}&gt;` |
| 363 | `                        View Details` |
| 364 | `                      &lt;/Link&gt;` |
| 365 | `                    &lt;/Button&gt;` |
| 366 | `                    {interview.feedback && (` |
| 367 | `                      &lt;div className="text-xs text-muted-foreground"&gt;` |
| 368 | `                        Score: {interview.feedback.overall_score` |
| 369 | `                          ? `${Math.round(interview.feedback.overall_score * 100)}%`` |
| 370 | `                          : 'N/A'}` |
| 371 | `                      &lt;/div&gt;` |
| 372 | `                    )}` |
| 373 | `                  &lt;/div&gt;` |
| 374 | `                )}` |
| 375 | `              &lt;/CardContent&gt;` |
| 376 | `            &lt;/Card&gt;` |
| 377 | `          ))}` |
| 378 | `        &lt;/div&gt;` |
| 379 | `      ) : (` |
| 380 | `        &lt;Card&gt;` |
| 381 | `          &lt;CardContent className="flex flex-col items-center justify-center py-12"&gt;` |
| 382 | `            &lt;MessageSquare className="h-12 w-12 text-muted-foreground mb-4" /&gt;` |
| 383 | `            &lt;h3 className="text-lg font-semibold mb-2"&gt;No interviews yet&lt;/h3&gt;` |
| 384 | `            &lt;p className="text-muted-foreground text-center mb-4"&gt;` |
| 385 | `              Create your first interview to start practicing` |
| 386 | `            &lt;/p&gt;` |
| 387 | `            &lt;Button onClick={() =&gt; setIsCreateOpen(true)}&gt;` |
| 388 | `              &lt;Plus className="mr-2 h-4 w-4" /&gt;` |
| 389 | `              Create Interview` |
| 390 | `            &lt;/Button&gt;` |
| 391 | `          &lt;/CardContent&gt;` |
| 392 | `        &lt;/Card&gt;` |
| 393 | `      )}` |
| 394 | `    &lt;/div&gt;` |
| 395 | `  );` |
| 396 | `}` |
| 397 | `` |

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
