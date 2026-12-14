# File: `frontend/app/dashboard/sandbox/page.tsx`

## 1. File Path

- Repository path: `frontend/app/dashboard/sandbox/page.tsx`
- Source file line count: 243

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useState } from 'react';` |
| 2 | `import { useMutation } from '@tanstack/react-query';` |
| 3 | `import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';` |
| 4 | `import { Button } from '@/components/ui/button';` |
| 5 | `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';` |
| 6 | `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';` |
| 7 | `import { Code, Play, Loader2, CheckCircle2, XCircle, Copy, Download } from 'lucide-react';` |
| 8 | `import { toast } from 'sonner';` |
| 9 | `import dynamic from 'next/dynamic';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 32 | Function/export | `SandboxPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useState } from 'react';` |
| 4 | `import { useMutation } from '@tanstack/react-query';` |
| 5 | `import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';` |
| 6 | `import { Button } from '@/components/ui/button';` |
| 7 | `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';` |
| 8 | `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';` |
| 9 | `import { Code, Play, Loader2, CheckCircle2, XCircle, Copy, Download } from 'lucide-react';` |
| 10 | `import { toast } from 'sonner';` |
| 11 | `import dynamic from 'next/dynamic';` |
| 12 | `` |
| 13 | `// Dynamically import Monaco Editor to avoid SSR issues` |
| 14 | `const MonacoEditor = dynamic(() =&gt; import('@monaco-editor/react'), {` |
| 15 | `  ssr: false,` |
| 16 | `  loading: () =&gt; (` |
| 17 | `    &lt;div className="h-[600px] flex items-center justify-center bg-muted rounded-md"&gt;` |
| 18 | `      &lt;Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /&gt;` |
| 19 | `    &lt;/div&gt;` |
| 20 | `  ),` |
| 21 | `});` |
| 22 | `` |
| 23 | `interface ExecutionResult {` |
| 24 | `  stdout: string;` |
| 25 | `  stderr: string;` |
| 26 | `  exit_code: number;` |
| 27 | `  execution_time_ms: number;` |
| 28 | `  success: boolean;` |
| 29 | `  error?: string;` |
| 30 | `}` |
| 31 | `` |
| 32 | `export default function SandboxPage() {` |
| 33 | `  const [code, setCode] = useState(`def fibonacci(n):` |
| 34 | `    """Calculate the nth Fibonacci number."""` |
| 35 | `    if n &lt;= 1:` |
| 36 | `        return n` |
| 37 | `    a, b = 0, 1` |
| 38 | `    for _ in range(2, n + 1):` |
| 39 | `        a, b = b, a + b` |
| 40 | `    return b` |
| 41 | `` |
| 42 | `# Test the function` |
| 43 | `print(fibonacci(10))`);` |
| 44 | `  const [language, setLanguage] = useState('python');` |
| 45 | `  const [result, setResult] = useState&lt;ExecutionResult \| null&gt;(null);` |
| 46 | `` |
| 47 | `  const executeMutation = useMutation({` |
| 48 | `    mutationFn: async (data: { code: string; language: string }) =&gt; {` |
| 49 | `      const { apiClient } = await import('@/lib/api/client');` |
| 50 | `      return apiClient.post&lt;ExecutionResult&gt;('/api/v1/sandbox/execute', {` |
| 51 | `        code: data.code,` |
| 52 | `        language: data.language,` |
| 53 | `      });` |
| 54 | `    },` |
| 55 | `    onSuccess: (data: ExecutionResult) =&gt; {` |
| 56 | `      setResult(data);` |
| 57 | `      if (data.success && data.exit_code === 0) {` |
| 58 | `        toast.success('Code executed successfully!');` |
| 59 | `      } else {` |
| 60 | `        toast.error(data.error \|\| 'Code execution failed');` |
| 61 | `      }` |
| 62 | `    },` |
| 63 | `    onError: (error: any) =&gt; {` |
| 64 | `      toast.error(error.message \|\| 'Failed to execute code');` |
| 65 | `      setResult({` |
| 66 | `        stdout: '',` |
| 67 | `        stderr: error.message \|\| 'Execution failed',` |
| 68 | `        exit_code: 1,` |
| 69 | `        execution_time_ms: 0,` |
| 70 | `        success: false,` |
| 71 | `        error: error.message,` |
| 72 | `      });` |
| 73 | `    },` |
| 74 | `  });` |
| 75 | `` |
| 76 | `  const handleExecute = () =&gt; {` |
| 77 | `    if (!code.trim()) {` |
| 78 | `      toast.error('Please enter some code');` |
| 79 | `      return;` |
| 80 | `    }` |
| 81 | `    executeMutation.mutate({ code, language });` |
| 82 | `  };` |
| 83 | `` |
| 84 | `  const handleCopy = () =&gt; {` |
| 85 | `    navigator.clipboard.writeText(code);` |
| 86 | `    toast.success('Code copied to clipboard!');` |
| 87 | `  };` |
| 88 | `` |
| 89 | `  const handleDownload = () =&gt; {` |
| 90 | `    const extension = language === 'python' ? 'py' : 'js';` |
| 91 | `    const blob = new Blob([code], { type: 'text/plain' });` |
| 92 | `    const url = URL.createObjectURL(blob);` |
| 93 | `    const a = document.createElement('a');` |
| 94 | `    a.href = url;` |
| 95 | `    a.download = `code.${extension}`;` |
| 96 | `    a.click();` |
| 97 | `    URL.revokeObjectURL(url);` |
| 98 | `    toast.success('Code downloaded!');` |
| 99 | `  };` |
| 100 | `` |
| 101 | `  const languageOptions = [` |
| 102 | `    { value: 'python', label: 'Python' },` |
| 103 | `    { value: 'javascript', label: 'JavaScript' },` |
| 104 | `  ];` |
| 105 | `` |
| 106 | `  const getLanguageForEditor = (lang: string) =&gt; {` |
| 107 | `    return lang === 'python' ? 'python' : 'javascript';` |
| 108 | `  };` |
| 109 | `` |
| 110 | `  return (` |
| 111 | `    &lt;div className="p-8"&gt;` |
| 112 | `      &lt;div className="mb-6 flex items-center justify-between"&gt;` |
| 113 | `        &lt;div&gt;` |
| 114 | `          &lt;h1 className="text-3xl font-bold tracking-tight"&gt;Code Practice&lt;/h1&gt;` |
| 115 | `          &lt;p className="text-muted-foreground mt-2"&gt;` |
| 116 | `            Write and test code in an isolated environment` |
| 117 | `          &lt;/p&gt;` |
| 118 | `        &lt;/div&gt;` |
| 119 | `        &lt;div className="flex items-center space-x-2"&gt;` |
| 120 | `          &lt;Select value={language} onValueChange={setLanguage}&gt;` |
| 121 | `            &lt;SelectTrigger className="w-[140px]"&gt;` |
| 122 | `              &lt;SelectValue /&gt;` |
| 123 | `            &lt;/SelectTrigger&gt;` |
| 124 | `            &lt;SelectContent&gt;` |
| 125 | `              {languageOptions.map((opt) =&gt; (` |
| 126 | `                &lt;SelectItem key={opt.value} value={opt.value}&gt;` |
| 127 | `                  {opt.label}` |
| 128 | `                &lt;/SelectItem&gt;` |
| 129 | `              ))}` |
| 130 | `            &lt;/SelectContent&gt;` |
| 131 | `          &lt;/Select&gt;` |
| 132 | `          &lt;Button variant="outline" size="sm" onClick={handleCopy}&gt;` |
| 133 | `            &lt;Copy className="mr-2 h-4 w-4" /&gt;` |
| 134 | `            Copy` |
| 135 | `          &lt;/Button&gt;` |
| 136 | `          &lt;Button variant="outline" size="sm" onClick={handleDownload}&gt;` |
| 137 | `            &lt;Download className="mr-2 h-4 w-4" /&gt;` |
| 138 | `            Download` |
| 139 | `          &lt;/Button&gt;` |
| 140 | `          &lt;Button` |
| 141 | `            onClick={handleExecute}` |
| 142 | `            disabled={executeMutation.isPending \|\| !code.trim()}` |
| 143 | `          &gt;` |
| 144 | `            {executeMutation.isPending ? (` |
| 145 | `              &lt;&gt;` |
| 146 | `                &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 147 | `                Running...` |
| 148 | `              &lt;/&gt;` |
| 149 | `            ) : (` |
| 150 | `              &lt;&gt;` |
| 151 | `                &lt;Play className="mr-2 h-4 w-4" /&gt;` |
| 152 | `                Run Code` |
| 153 | `              &lt;/&gt;` |
| 154 | `            )}` |
| 155 | `          &lt;/Button&gt;` |
| 156 | `        &lt;/div&gt;` |
| 157 | `      &lt;/div&gt;` |
| 158 | `` |
| 159 | `      &lt;div className="grid gap-6 lg:grid-cols-2"&gt;` |
| 160 | `        {/* Code Editor */}` |
| 161 | `        &lt;Card className="lg:col-span-1"&gt;` |
| 162 | `          &lt;CardHeader&gt;` |
| 163 | `            &lt;CardTitle className="flex items-center"&gt;` |
| 164 | `              &lt;Code className="mr-2 h-5 w-5" /&gt;` |
| 165 | `              Editor` |
| 166 | `            &lt;/CardTitle&gt;` |
| 167 | `          &lt;/CardHeader&gt;` |
| 168 | `          &lt;CardContent&gt;` |
| 169 | `            &lt;div className="border rounded-md overflow-hidden"&gt;` |
| 170 | `              &lt;MonacoEditor` |
| 171 | `                height="600px"` |
| 172 | `                language={getLanguageForEditor(language)}` |
| 173 | `                value={code}` |
| 174 | `                onChange={(value) =&gt; setCode(value \|\| '')}` |
| 175 | `                theme="vs-dark"` |
| 176 | `                options={{` |
| 177 | `                  minimap: { enabled: false },` |
| 178 | `                  fontSize: 14,` |
| 179 | `                  lineNumbers: 'on',` |
| 180 | `                  scrollBeyondLastLine: false,` |
| 181 | `                  automaticLayout: true,` |
| 182 | `                  tabSize: 2,` |
| 183 | `                  wordWrap: 'on',` |
| 184 | `                }}` |
| 185 | `              /&gt;` |
| 186 | `            &lt;/div&gt;` |
| 187 | `          &lt;/CardContent&gt;` |
| 188 | `        &lt;/Card&gt;` |
| 189 | `` |
| 190 | `        {/* Output */}` |
| 191 | `        &lt;Card className="lg:col-span-1"&gt;` |
| 192 | `          &lt;CardHeader&gt;` |
| 193 | `            &lt;CardTitle&gt;Output&lt;/CardTitle&gt;` |
| 194 | `          &lt;/CardHeader&gt;` |
| 195 | `          &lt;CardContent&gt;` |
| 196 | `            {result ? (` |
| 197 | `              &lt;Tabs defaultValue="stdout" className="w-full"&gt;` |
| 198 | `                &lt;TabsList className="grid w-full grid-cols-2"&gt;` |
| 199 | `                  &lt;TabsTrigger value="stdout"&gt;Output&lt;/TabsTrigger&gt;` |
| 200 | `                  &lt;TabsTrigger value="stderr"&gt;Errors&lt;/TabsTrigger&gt;` |
| 201 | `                &lt;/TabsList&gt;` |
| 202 | `                &lt;TabsContent value="stdout" className="mt-4"&gt;` |
| 203 | `                  &lt;div className="bg-muted rounded-md p-4 min-h-[500px] max-h-[500px] overflow-auto"&gt;` |
| 204 | `                    &lt;pre className="text-sm font-mono whitespace-pre-wrap"&gt;` |
| 205 | `                      {result.stdout \|\| '(no output)'}` |
| 206 | `                    &lt;/pre&gt;` |
| 207 | `                  &lt;/div&gt;` |
| 208 | `                  &lt;div className="mt-4 flex items-center justify-between text-sm text-muted-foreground"&gt;` |
| 209 | `                    &lt;div className="flex items-center space-x-4"&gt;` |
| 210 | `                      &lt;span&gt;` |
| 211 | `                        Exit Code: {result.exit_code}` |
| 212 | `                        {result.exit_code === 0 ? (` |
| 213 | `                          &lt;CheckCircle2 className="inline ml-2 h-4 w-4 text-green-500" /&gt;` |
| 214 | `                        ) : (` |
| 215 | `                          &lt;XCircle className="inline ml-2 h-4 w-4 text-red-500" /&gt;` |
| 216 | `                        )}` |
| 217 | `                      &lt;/span&gt;` |
| 218 | `                      &lt;span&gt;Time: {(result.execution_time_ms / 1000).toFixed(3)}s&lt;/span&gt;` |
| 219 | `                    &lt;/div&gt;` |
| 220 | `                  &lt;/div&gt;` |
| 221 | `                &lt;/TabsContent&gt;` |
| 222 | `                &lt;TabsContent value="stderr" className="mt-4"&gt;` |
| 223 | `                  &lt;div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 min-h-[500px] max-h-[500px] overflow-auto"&gt;` |
| 224 | `                    &lt;pre className="text-sm font-mono whitespace-pre-wrap text-destructive"&gt;` |
| 225 | `                      {result.stderr \|\| '(no errors)'}` |
| 226 | `                    &lt;/pre&gt;` |
| 227 | `                  &lt;/div&gt;` |
| 228 | `                &lt;/TabsContent&gt;` |
| 229 | `              &lt;/Tabs&gt;` |
| 230 | `            ) : (` |
| 231 | `              &lt;div className="bg-muted rounded-md p-4 min-h-[500px] flex items-center justify-center"&gt;` |
| 232 | `                &lt;p className="text-muted-foreground"&gt;` |
| 233 | `                  Run your code to see the output here` |
| 234 | `                &lt;/p&gt;` |
| 235 | `              &lt;/div&gt;` |
| 236 | `            )}` |
| 237 | `          &lt;/CardContent&gt;` |
| 238 | `        &lt;/Card&gt;` |
| 239 | `      &lt;/div&gt;` |
| 240 | `    &lt;/div&gt;` |
| 241 | `  );` |
| 242 | `}` |
| 243 | `` |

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
