# File: `frontend/app/dashboard/resumes/[id]/page.tsx`

## 1. File Path

- Repository path: `frontend/app/dashboard/resumes/[id]/page.tsx`
- Source file line count: 175

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useParams, useRouter } from 'next/navigation';` |
| 2 | `import { useQuery } from '@tanstack/react-query';` |
| 3 | `import { Card, CardContent } from '@/components/ui/card';` |
| 4 | `import { Button } from '@/components/ui/button';` |
| 5 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 6 | `import { ArrowLeft, FileText, AlertCircle } from 'lucide-react';` |
| 7 | `import { resumesApi } from '@/lib/api/resumes';` |
| 8 | `import { ResumeDisplay } from '@/components/resume/resume-display';` |
| 9 | `import Link from 'next/link';` |
| 10 | `import { Badge } from '@/components/ui/badge';` |
| 11 | `import { CheckCircle2 } from 'lucide-react';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 25 | Function/export | `ResumeDetailPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useParams, useRouter } from 'next/navigation';` |
| 4 | `import { useQuery } from '@tanstack/react-query';` |
| 5 | `import { Card, CardContent } from '@/components/ui/card';` |
| 6 | `import { Button } from '@/components/ui/button';` |
| 7 | `import { Skeleton } from '@/components/ui/skeleton';` |
| 8 | `import { ArrowLeft, FileText, AlertCircle } from 'lucide-react';` |
| 9 | `import { resumesApi } from '@/lib/api/resumes';` |
| 10 | `import { ResumeDisplay } from '@/components/resume/resume-display';` |
| 11 | `import Link from 'next/link';` |
| 12 | `import { Badge } from '@/components/ui/badge';` |
| 13 | `import { CheckCircle2 } from 'lucide-react';` |
| 14 | `` |
| 15 | `interface Resume {` |
| 16 | `  id: number;` |
| 17 | `  file_name: string;` |
| 18 | `  file_size: number;` |
| 19 | `  file_type: string;` |
| 20 | `  analysis_status: 'pending' \| 'processing' \| 'completed' \| 'failed';` |
| 21 | `  created_at: string;` |
| 22 | `  extracted_data?: any;` |
| 23 | `}` |
| 24 | `` |
| 25 | `export default function ResumeDetailPage() {` |
| 26 | `  const params = useParams();` |
| 27 | `  const router = useRouter();` |
| 28 | `  const resumeId = parseInt(params.id as string);` |
| 29 | `` |
| 30 | `  // Fetch resume` |
| 31 | `  const { data: resume, isLoading } = useQuery&lt;Resume&gt;({` |
| 32 | `    queryKey: ['resume', resumeId],` |
| 33 | `    queryFn: () =&gt; resumesApi.get(resumeId),` |
| 34 | `    enabled: !!resumeId,` |
| 35 | `  });` |
| 36 | `` |
| 37 | `  const formatFileSize = (bytes: number) =&gt; {` |
| 38 | `    if (bytes &lt; 1024) return bytes + ' B';` |
| 39 | `    if (bytes &lt; 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';` |
| 40 | `    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';` |
| 41 | `  };` |
| 42 | `` |
| 43 | `  if (isLoading) {` |
| 44 | `    return (` |
| 45 | `      &lt;div className="min-h-screen bg-background p-8"&gt;` |
| 46 | `        &lt;div className="max-w-5xl mx-auto space-y-6"&gt;` |
| 47 | `          &lt;Skeleton className="h-16 w-full" /&gt;` |
| 48 | `          &lt;Skeleton className="h-64 w-full" /&gt;` |
| 49 | `          &lt;Skeleton className="h-64 w-full" /&gt;` |
| 50 | `        &lt;/div&gt;` |
| 51 | `      &lt;/div&gt;` |
| 52 | `    );` |
| 53 | `  }` |
| 54 | `` |
| 55 | `  if (!resume) {` |
| 56 | `    return (` |
| 57 | `      &lt;div className="min-h-screen bg-background p-8"&gt;` |
| 58 | `        &lt;div className="max-w-5xl mx-auto"&gt;` |
| 59 | `          &lt;Card&gt;` |
| 60 | `            &lt;CardContent className="py-12 text-center"&gt;` |
| 61 | `              &lt;AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" /&gt;` |
| 62 | `              &lt;p className="text-muted-foreground"&gt;Resume not found&lt;/p&gt;` |
| 63 | `              &lt;Button asChild className="mt-4" variant="outline"&gt;` |
| 64 | `                &lt;Link href="/dashboard/resumes"&gt;Back to Resumes&lt;/Link&gt;` |
| 65 | `              &lt;/Button&gt;` |
| 66 | `            &lt;/CardContent&gt;` |
| 67 | `          &lt;/Card&gt;` |
| 68 | `        &lt;/div&gt;` |
| 69 | `      &lt;/div&gt;` |
| 70 | `    );` |
| 71 | `  }` |
| 72 | `` |
| 73 | `  if (resume.analysis_status !== 'completed') {` |
| 74 | `    return (` |
| 75 | `      &lt;div className="min-h-screen bg-background p-8"&gt;` |
| 76 | `        &lt;div className="max-w-5xl mx-auto"&gt;` |
| 77 | `          &lt;div className="mb-6"&gt;` |
| 78 | `            &lt;Button variant="ghost" size="sm" asChild&gt;` |
| 79 | `              &lt;Link href="/dashboard/resumes"&gt;` |
| 80 | `                &lt;ArrowLeft className="mr-2 h-4 w-4" /&gt;` |
| 81 | `                Back to Resumes` |
| 82 | `              &lt;/Link&gt;` |
| 83 | `            &lt;/Button&gt;` |
| 84 | `          &lt;/div&gt;` |
| 85 | `          &lt;Card&gt;` |
| 86 | `            &lt;CardContent className="py-12 text-center"&gt;` |
| 87 | `              &lt;AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" /&gt;` |
| 88 | `              &lt;p className="text-muted-foreground"&gt;` |
| 89 | `                Resume analysis is {resume.analysis_status === 'processing' ? 'in progress' : resume.analysis_status}.` |
| 90 | `                Please check back later.` |
| 91 | `              &lt;/p&gt;` |
| 92 | `              &lt;Button asChild className="mt-4" variant="outline"&gt;` |
| 93 | `                &lt;Link href="/dashboard/resumes"&gt;Back to Resumes&lt;/Link&gt;` |
| 94 | `              &lt;/Button&gt;` |
| 95 | `            &lt;/CardContent&gt;` |
| 96 | `          &lt;/Card&gt;` |
| 97 | `        &lt;/div&gt;` |
| 98 | `      &lt;/div&gt;` |
| 99 | `    );` |
| 100 | `  }` |
| 101 | `` |
| 102 | `  if (!resume.extracted_data) {` |
| 103 | `    return (` |
| 104 | `      &lt;div className="min-h-screen bg-background p-8"&gt;` |
| 105 | `        &lt;div className="max-w-5xl mx-auto"&gt;` |
| 106 | `          &lt;div className="mb-6"&gt;` |
| 107 | `            &lt;Button variant="ghost" size="sm" asChild&gt;` |
| 108 | `              &lt;Link href="/dashboard/resumes"&gt;` |
| 109 | `                &lt;ArrowLeft className="mr-2 h-4 w-4" /&gt;` |
| 110 | `                Back to Resumes` |
| 111 | `              &lt;/Link&gt;` |
| 112 | `            &lt;/Button&gt;` |
| 113 | `          &lt;/div&gt;` |
| 114 | `          &lt;Card&gt;` |
| 115 | `            &lt;CardContent className="py-12 text-center"&gt;` |
| 116 | `              &lt;AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" /&gt;` |
| 117 | `              &lt;p className="text-muted-foreground"&gt;` |
| 118 | `                No extracted data available for this resume.` |
| 119 | `              &lt;/p&gt;` |
| 120 | `              &lt;Button asChild className="mt-4" variant="outline"&gt;` |
| 121 | `                &lt;Link href="/dashboard/resumes"&gt;Back to Resumes&lt;/Link&gt;` |
| 122 | `              &lt;/Button&gt;` |
| 123 | `            &lt;/CardContent&gt;` |
| 124 | `          &lt;/Card&gt;` |
| 125 | `        &lt;/div&gt;` |
| 126 | `      &lt;/div&gt;` |
| 127 | `    );` |
| 128 | `  }` |
| 129 | `` |
| 130 | `  return (` |
| 131 | `    &lt;div className="min-h-screen bg-background"&gt;` |
| 132 | `      {/* Header Bar */}` |
| 133 | `      &lt;div className="border-b border-border bg-background sticky top-0 z-10"&gt;` |
| 134 | `        &lt;div className="max-w-5xl mx-auto px-8 py-4"&gt;` |
| 135 | `          &lt;div className="flex items-center justify-between"&gt;` |
| 136 | `            &lt;div className="flex items-center gap-4"&gt;` |
| 137 | `              &lt;Button variant="ghost" size="sm" asChild&gt;` |
| 138 | `                &lt;Link href="/dashboard/resumes"&gt;` |
| 139 | `                  &lt;ArrowLeft className="mr-2 h-4 w-4" /&gt;` |
| 140 | `                  Back` |
| 141 | `                &lt;/Link&gt;` |
| 142 | `              &lt;/Button&gt;` |
| 143 | `              &lt;div className="flex items-center gap-2"&gt;` |
| 144 | `                &lt;FileText className="h-5 w-5 text-muted-foreground" /&gt;` |
| 145 | `                &lt;h1 className="text-lg font-semibold"&gt;{resume.file_name}&lt;/h1&gt;` |
| 146 | `              &lt;/div&gt;` |
| 147 | `            &lt;/div&gt;` |
| 148 | `            &lt;div className="flex items-center gap-3 text-sm text-muted-foreground"&gt;` |
| 149 | `              &lt;span&gt;{formatFileSize(resume.file_size)}&lt;/span&gt;` |
| 150 | `              &lt;span&gt;•&lt;/span&gt;` |
| 151 | `              &lt;span&gt;{new Date(resume.created_at).toLocaleDateString()}&lt;/span&gt;` |
| 152 | `              &lt;Badge variant="default" className="bg-green-500"&gt;` |
| 153 | `                &lt;CheckCircle2 className="mr-1 h-3 w-3" /&gt;` |
| 154 | `                Analyzed` |
| 155 | `              &lt;/Badge&gt;` |
| 156 | `            &lt;/div&gt;` |
| 157 | `          &lt;/div&gt;` |
| 158 | `        &lt;/div&gt;` |
| 159 | `      &lt;/div&gt;` |
| 160 | `` |
| 161 | `      {/* Resume Content */}` |
| 162 | `      &lt;div className="p-8"&gt;` |
| 163 | `        &lt;ResumeDisplay ` |
| 164 | `          resumeData={resume.extracted_data} ` |
| 165 | `          fileName={resume.file_name}` |
| 166 | `        /&gt;` |
| 167 | `      &lt;/div&gt;` |
| 168 | `    &lt;/div&gt;` |
| 169 | `  );` |
| 170 | `}` |
| 171 | `` |
| 172 | `` |
| 173 | `` |
| 174 | `` |
| 175 | `` |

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
