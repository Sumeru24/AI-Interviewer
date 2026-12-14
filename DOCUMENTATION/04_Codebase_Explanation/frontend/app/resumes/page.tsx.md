# File: `frontend/app/resumes/page.tsx`

## 1. File Path

- Repository path: `frontend/app/resumes/page.tsx`
- Source file line count: 270

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useState } from 'react';` |
| 2 | `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';` |
| 3 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 4 | `import { Button } from '@/components/ui/button';` |
| 5 | `import { Badge } from '@/components/ui/badge';` |
| 6 | `import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';` |
| 7 | `import { Input } from '@/components/ui/input';` |
| 8 | `import { Label } from '@/components/ui/label';` |
| 9 | `import { Upload, FileText, CheckCircle2, XCircle, Loader2, Trash2 } from 'lucide-react';` |
| 10 | `import { resumesApi } from '@/lib/api/resumes';` |
| 11 | `import { toast } from 'sonner';` |
| 12 | `import Link from 'next/link';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 26 | Function/export | `ResumesPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useState } from 'react';` |
| 4 | `import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';` |
| 5 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 6 | `import { Button } from '@/components/ui/button';` |
| 7 | `import { Badge } from '@/components/ui/badge';` |
| 8 | `import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';` |
| 9 | `import { Input } from '@/components/ui/input';` |
| 10 | `import { Label } from '@/components/ui/label';` |
| 11 | `import { Upload, FileText, CheckCircle2, XCircle, Loader2, Trash2 } from 'lucide-react';` |
| 12 | `import { resumesApi } from '@/lib/api/resumes';` |
| 13 | `import { toast } from 'sonner';` |
| 14 | `import Link from 'next/link';` |
| 15 | `` |
| 16 | `interface Resume {` |
| 17 | `  id: number;` |
| 18 | `  file_name: string;` |
| 19 | `  file_size: number;` |
| 20 | `  file_type: string;` |
| 21 | `  analysis_status: 'pending' \| 'processing' \| 'completed' \| 'failed';` |
| 22 | `  created_at: string;` |
| 23 | `  extracted_data?: any;` |
| 24 | `}` |
| 25 | `` |
| 26 | `export default function ResumesPage() {` |
| 27 | `  const [isUploadOpen, setIsUploadOpen] = useState(false);` |
| 28 | `  const [selectedFile, setSelectedFile] = useState&lt;File \| null&gt;(null);` |
| 29 | `  const [uploadProgress, setUploadProgress] = useState(0);` |
| 30 | `  const queryClient = useQueryClient();` |
| 31 | `` |
| 32 | `  // Fetch resumes` |
| 33 | `  const { data: resumes, isLoading } = useQuery&lt;Resume[]&gt;({` |
| 34 | `    queryKey: ['resumes'],` |
| 35 | `    queryFn: () =&gt; resumesApi.list(),` |
| 36 | `  });` |
| 37 | `` |
| 38 | `  // Upload mutation` |
| 39 | `  const uploadMutation = useMutation({` |
| 40 | `    mutationFn: async (file: File) =&gt; {` |
| 41 | `      return resumesApi.upload(file, (progress) =&gt; setUploadProgress(progress));` |
| 42 | `    },` |
| 43 | `    onSuccess: () =&gt; {` |
| 44 | `      toast.success('Resume uploaded successfully!');` |
| 45 | `      queryClient.invalidateQueries({ queryKey: ['resumes'] });` |
| 46 | `      setIsUploadOpen(false);` |
| 47 | `      setSelectedFile(null);` |
| 48 | `      setUploadProgress(0);` |
| 49 | `    },` |
| 50 | `    onError: (error: any) =&gt; {` |
| 51 | `      toast.error(error.message \|\| 'Failed to upload resume');` |
| 52 | `    },` |
| 53 | `  });` |
| 54 | `` |
| 55 | `  const handleFileSelect = (e: React.ChangeEvent&lt;HTMLInputElement&gt;) =&gt; {` |
| 56 | `    const file = e.target.files?.[0];` |
| 57 | `    if (file) {` |
| 58 | `      if (file.type !== 'application/pdf') {` |
| 59 | `        toast.error('Only PDF files are supported');` |
| 60 | `        return;` |
| 61 | `      }` |
| 62 | `      if (file.size &gt; 10 * 1024 * 1024) {` |
| 63 | `        toast.error('File size must be less than 10MB');` |
| 64 | `        return;` |
| 65 | `      }` |
| 66 | `      setSelectedFile(file);` |
| 67 | `    }` |
| 68 | `  };` |
| 69 | `` |
| 70 | `  const handleUpload = () =&gt; {` |
| 71 | `    if (!selectedFile) return;` |
| 72 | `    uploadMutation.mutate(selectedFile);` |
| 73 | `  };` |
| 74 | `` |
| 75 | `  const getStatusBadge = (status: string) =&gt; {` |
| 76 | `    switch (status) {` |
| 77 | `      case 'completed':` |
| 78 | `        return &lt;Badge variant="default" className="bg-green-500"&gt;&lt;CheckCircle2 className="mr-1 h-3 w-3" /&gt;Completed&lt;/Badge&gt;;` |
| 79 | `      case 'processing':` |
| 80 | `        return &lt;Badge variant="secondary"&gt;&lt;Loader2 className="mr-1 h-3 w-3 animate-spin" /&gt;Processing&lt;/Badge&gt;;` |
| 81 | `      case 'failed':` |
| 82 | `        return &lt;Badge variant="destructive"&gt;&lt;XCircle className="mr-1 h-3 w-3" /&gt;Failed&lt;/Badge&gt;;` |
| 83 | `      default:` |
| 84 | `        return &lt;Badge variant="outline"&gt;Pending&lt;/Badge&gt;;` |
| 85 | `    }` |
| 86 | `  };` |
| 87 | `` |
| 88 | `  const formatFileSize = (bytes: number) =&gt; {` |
| 89 | `    if (bytes &lt; 1024) return bytes + ' B';` |
| 90 | `    if (bytes &lt; 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';` |
| 91 | `    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';` |
| 92 | `  };` |
| 93 | `` |
| 94 | `  // Delete mutation` |
| 95 | `  const deleteMutation = useMutation({` |
| 96 | `    mutationFn: async (id: number) =&gt; {` |
| 97 | `      return resumesApi.delete(id);` |
| 98 | `    },` |
| 99 | `    onSuccess: () =&gt; {` |
| 100 | `      toast.success('Resume deleted successfully!');` |
| 101 | `      queryClient.invalidateQueries({ queryKey: ['resumes'] });` |
| 102 | `    },` |
| 103 | `    onError: (error: any) =&gt; {` |
| 104 | `      toast.error(error.message \|\| 'Failed to delete resume');` |
| 105 | `    },` |
| 106 | `  });` |
| 107 | `` |
| 108 | `  const handleDelete = (id: number, fileName: string) =&gt; {` |
| 109 | `    if (window.confirm(`Are you sure you want to delete "${fileName}"? This action cannot be undone.`)) {` |
| 110 | `      deleteMutation.mutate(id);` |
| 111 | `    }` |
| 112 | `  };` |
| 113 | `` |
| 114 | `  return (` |
| 115 | `    &lt;div className="mx-auto max-w-7xl space-y-8 px-6 py-8 md:px-10 md:py-10"&gt;` |
| 116 | `      &lt;div className="relative overflow-hidden rounded-[26px] border border-[#263b2b] bg-[#1f2c21] p-6 text-white md:p-9"&gt;` |
| 117 | `        &lt;div className="aesthetic-grid absolute inset-0 opacity-25" /&gt;` |
| 118 | `        &lt;div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end"&gt;` |
| 119 | `          &lt;div className="max-w-2xl"&gt;` |
| 120 | `            &lt;p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-emerald-200"&gt;Your interview toolkit&lt;/p&gt;` |
| 121 | `            &lt;h1 className="text-3xl font-semibold tracking-[-.04em] md:text-5xl"&gt;Resumes&lt;/h1&gt;` |
| 122 | `            &lt;p className="mt-3 text-sm leading-6 text-white/65 md:text-base"&gt;` |
| 123 | `              Add your experience once, then use it to make your interview practice more personal.` |
| 124 | `            &lt;/p&gt;` |
| 125 | `          &lt;/div&gt;` |
| 126 | `        &lt;Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}&gt;` |
| 127 | `          &lt;DialogTrigger asChild&gt;` |
| 128 | `            &lt;Button className="shrink-0 bg-white text-[#1f2c21] hover:bg-white/90"&gt;` |
| 129 | `              &lt;Upload className="mr-2 h-4 w-4" /&gt;` |
| 130 | `              Upload Resume` |
| 131 | `            &lt;/Button&gt;` |
| 132 | `          &lt;/DialogTrigger&gt;` |
| 133 | `          &lt;DialogContent&gt;` |
| 134 | `            &lt;DialogHeader&gt;` |
| 135 | `              &lt;DialogTitle&gt;Upload Resume&lt;/DialogTitle&gt;` |
| 136 | `              &lt;DialogDescription&gt;` |
| 137 | `                Upload a PDF resume to get personalized interview questions` |
| 138 | `              &lt;/DialogDescription&gt;` |
| 139 | `            &lt;/DialogHeader&gt;` |
| 140 | `            &lt;div className="space-y-4"&gt;` |
| 141 | `              &lt;div className="space-y-2"&gt;` |
| 142 | `                &lt;Label htmlFor="file"&gt;Select PDF File&lt;/Label&gt;` |
| 143 | `                &lt;Input` |
| 144 | `                  id="file"` |
| 145 | `                  type="file"` |
| 146 | `                  accept=".pdf"` |
| 147 | `                  onChange={handleFileSelect}` |
| 148 | `                  disabled={uploadMutation.isPending}` |
| 149 | `                /&gt;` |
| 150 | `                {selectedFile && (` |
| 151 | `                  &lt;div className="text-sm text-muted-foreground"&gt;` |
| 152 | `                    Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)` |
| 153 | `                  &lt;/div&gt;` |
| 154 | `                )}` |
| 155 | `              &lt;/div&gt;` |
| 156 | `              {uploadProgress &gt; 0 && uploadProgress &lt; 100 && (` |
| 157 | `                &lt;div className="space-y-2"&gt;` |
| 158 | `                  &lt;div className="flex justify-between text-sm"&gt;` |
| 159 | `                    &lt;span&gt;Uploading...&lt;/span&gt;` |
| 160 | `                    &lt;span&gt;{uploadProgress}%&lt;/span&gt;` |
| 161 | `                  &lt;/div&gt;` |
| 162 | `                  &lt;div className="h-2 bg-secondary rounded-full overflow-hidden"&gt;` |
| 163 | `                    &lt;div` |
| 164 | `                      className="h-full bg-primary transition-all duration-300"` |
| 165 | `                      style={{ width: `${uploadProgress}%` }}` |
| 166 | `                    /&gt;` |
| 167 | `                  &lt;/div&gt;` |
| 168 | `                &lt;/div&gt;` |
| 169 | `              )}` |
| 170 | `              &lt;Button` |
| 171 | `                onClick={handleUpload}` |
| 172 | `                disabled={!selectedFile \|\| uploadMutation.isPending}` |
| 173 | `                className="w-full"` |
| 174 | `              &gt;` |
| 175 | `                {uploadMutation.isPending ? (` |
| 176 | `                  &lt;&gt;` |
| 177 | `                    &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 178 | `                    Uploading...` |
| 179 | `                  &lt;/&gt;` |
| 180 | `                ) : (` |
| 181 | `                  &lt;&gt;` |
| 182 | `                    &lt;Upload className="mr-2 h-4 w-4" /&gt;` |
| 183 | `                    Upload` |
| 184 | `                  &lt;/&gt;` |
| 185 | `                )}` |
| 186 | `              &lt;/Button&gt;` |
| 187 | `            &lt;/div&gt;` |
| 188 | `          &lt;/DialogContent&gt;` |
| 189 | `        &lt;/Dialog&gt;` |
| 190 | `      &lt;/div&gt;` |
| 191 | `      &lt;/div&gt;` |
| 192 | `` |
| 193 | `      {isLoading ? (` |
| 194 | `        &lt;div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"&gt;` |
| 195 | `          {[1, 2, 3].map((i) =&gt; (` |
| 196 | `            &lt;Card key={i} className="animate-pulse"&gt;` |
| 197 | `              &lt;CardHeader&gt;` |
| 198 | `                &lt;div className="h-4 bg-muted rounded w-3/4" /&gt;` |
| 199 | `                &lt;div className="h-3 bg-muted rounded w-1/2 mt-2" /&gt;` |
| 200 | `              &lt;/CardHeader&gt;` |
| 201 | `            &lt;/Card&gt;` |
| 202 | `          ))}` |
| 203 | `        &lt;/div&gt;` |
| 204 | `      ) : resumes && resumes.length &gt; 0 ? (` |
| 205 | `        &lt;div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"&gt;` |
| 206 | `          {resumes.map((resume) =&gt; (` |
| 207 | `            &lt;Card key={resume.id} className="enter-up border-border/80 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg"&gt;` |
| 208 | `              &lt;CardHeader&gt;` |
| 209 | `                &lt;div className="flex items-start justify-between"&gt;` |
| 210 | `                  &lt;div className="flex items-center space-x-2"&gt;` |
| 211 | `                    &lt;FileText className="h-5 w-5 text-muted-foreground" /&gt;` |
| 212 | `                    &lt;CardTitle className="text-lg"&gt;{resume.file_name}&lt;/CardTitle&gt;` |
| 213 | `                  &lt;/div&gt;` |
| 214 | `                &lt;/div&gt;` |
| 215 | `                &lt;CardDescription&gt;` |
| 216 | `                  {formatFileSize(resume.file_size)} • {new Date(resume.created_at).toLocaleDateString()}` |
| 217 | `                &lt;/CardDescription&gt;` |
| 218 | `              &lt;/CardHeader&gt;` |
| 219 | `              &lt;CardContent&gt;` |
| 220 | `                &lt;div className="flex items-center justify-between gap-2"&gt;` |
| 221 | `                  {getStatusBadge(resume.analysis_status)}` |
| 222 | `                  &lt;div className="flex items-center gap-2"&gt;` |
| 223 | `                    {resume.analysis_status === 'completed' && (` |
| 224 | `                      &lt;Button` |
| 225 | `                        variant="outline"` |
| 226 | `                        size="sm"` |
| 227 | `                        asChild` |
| 228 | `                      &gt;` |
| 229 | `                        &lt;Link href={`/resumes/${resume.id}`}&gt;` |
| 230 | `                          View Resume` |
| 231 | `                        &lt;/Link&gt;` |
| 232 | `                      &lt;/Button&gt;` |
| 233 | `                    )}` |
| 234 | `                    &lt;Button` |
| 235 | `                      variant="destructive"` |
| 236 | `                      size="sm"` |
| 237 | `                      onClick={() =&gt; handleDelete(resume.id, resume.file_name)}` |
| 238 | `                      disabled={deleteMutation.isPending}` |
| 239 | `                      title="Delete resume"` |
| 240 | `                    &gt;` |
| 241 | `                      {deleteMutation.isPending ? (` |
| 242 | `                        &lt;Loader2 className="h-4 w-4 animate-spin" /&gt;` |
| 243 | `                      ) : (` |
| 244 | `                        &lt;Trash2 className="h-4 w-4" /&gt;` |
| 245 | `                      )}` |
| 246 | `                    &lt;/Button&gt;` |
| 247 | `                  &lt;/div&gt;` |
| 248 | `                &lt;/div&gt;` |
| 249 | `              &lt;/CardContent&gt;` |
| 250 | `            &lt;/Card&gt;` |
| 251 | `          ))}` |
| 252 | `        &lt;/div&gt;` |
| 253 | `      ) : (` |
| 254 | `        &lt;Card&gt;` |
| 255 | `          &lt;CardContent className="flex flex-col items-center justify-center py-12"&gt;` |
| 256 | `            &lt;FileText className="h-12 w-12 text-muted-foreground mb-4" /&gt;` |
| 257 | `            &lt;h3 className="text-lg font-semibold mb-2"&gt;No resumes uploaded&lt;/h3&gt;` |
| 258 | `            &lt;p className="text-muted-foreground text-center mb-4"&gt;` |
| 259 | `              Upload your first resume to get started with personalized interview preparation` |
| 260 | `            &lt;/p&gt;` |
| 261 | `            &lt;Button onClick={() =&gt; setIsUploadOpen(true)}&gt;` |
| 262 | `              &lt;Upload className="mr-2 h-4 w-4" /&gt;` |
| 263 | `              Upload Resume` |
| 264 | `            &lt;/Button&gt;` |
| 265 | `          &lt;/CardContent&gt;` |
| 266 | `        &lt;/Card&gt;` |
| 267 | `      )}` |
| 268 | `    &lt;/div&gt;` |
| 269 | `  );` |
| 270 | `}` |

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
