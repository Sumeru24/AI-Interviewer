# File: `frontend/app/(auth)/login/page.tsx`

## 1. File Path

- Repository path: `frontend/app/(auth)/login/page.tsx`
- Source file line count: 189

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useEffect, useState } from 'react';` |
| 2 | `import { useRouter } from 'next/navigation';` |
| 3 | `import Link from 'next/link';` |
| 4 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 5 | `import { GoogleAuthButton } from '@/components/auth/google-auth-button';` |
| 6 | `import { getAuthErrorMessage } from '@/lib/auth/errors';` |
| 7 | `import { Button } from '@/components/ui/button';` |
| 8 | `import { Input } from '@/components/ui/input';` |
| 9 | `import { Label } from '@/components/ui/label';` |
| 10 | `import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';` |
| 11 | `import { Alert, AlertDescription } from '@/components/ui/alert';` |
| 12 | `import { Loader2, Mail, Lock, LogIn, Sparkles, Check } from 'lucide-react';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 16 | Function/export | `LoginPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useState } from 'react';` |
| 4 | `import { useRouter } from 'next/navigation';` |
| 5 | `import Link from 'next/link';` |
| 6 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 7 | `import { GoogleAuthButton } from '@/components/auth/google-auth-button';` |
| 8 | `import { getAuthErrorMessage } from '@/lib/auth/errors';` |
| 9 | `import { Button } from '@/components/ui/button';` |
| 10 | `import { Input } from '@/components/ui/input';` |
| 11 | `import { Label } from '@/components/ui/label';` |
| 12 | `import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';` |
| 13 | `import { Alert, AlertDescription } from '@/components/ui/alert';` |
| 14 | `import { Loader2, Mail, Lock, LogIn, Sparkles, Check } from 'lucide-react';` |
| 15 | `` |
| 16 | `export default function LoginPage() {` |
| 17 | `  const router = useRouter();` |
| 18 | `  const { login, isLoading } = useAuthStore();` |
| 19 | `  const [email, setEmail] = useState('');` |
| 20 | `  const [password, setPassword] = useState('');` |
| 21 | `  const [error, setError] = useState&lt;string \| null&gt;(null);` |
| 22 | `` |
| 23 | `  // Show safe error messages returned by the Google callback and remove the` |
| 24 | `  // code from the address bar so a refresh does not repeat it.` |
| 25 | `  useEffect(() =&gt; {` |
| 26 | `    if (typeof window === 'undefined') return;` |
| 27 | `` |
| 28 | `    const params = new URLSearchParams(window.location.search);` |
| 29 | `    const code = params.get('error');` |
| 30 | `    if (!code) return;` |
| 31 | `` |
| 32 | `    const message = getAuthErrorMessage(code);` |
| 33 | `    window.history.replaceState({}, '', window.location.pathname);` |
| 34 | `` |
| 35 | `    // Defer so the initial render is not followed by a synchronous cascading` |
| 36 | `    // state update in the effect.` |
| 37 | `    const timer = window.setTimeout(() =&gt; setError(message), 0);` |
| 38 | `    return () =&gt; window.clearTimeout(timer);` |
| 39 | `  }, []);` |
| 40 | `` |
| 41 | `  const handleSubmit = async (e: React.FormEvent) =&gt; {` |
| 42 | `    e.preventDefault();` |
| 43 | `    setError(null);` |
| 44 | `` |
| 45 | `    try {` |
| 46 | `      await login(email, password);` |
| 47 | `      router.push('/dashboard');` |
| 48 | `    } catch (err) {` |
| 49 | `      setError(err instanceof Error ? err.message : 'Invalid email or password');` |
| 50 | `    }` |
| 51 | `  };` |
| 52 | `` |
| 53 | `  return (` |
| 54 | `    &lt;div className="relative min-h-screen overflow-hidden bg-[#f4f2ea] lg:grid lg:grid-cols-[1.05fr_.95fr]"&gt;` |
| 55 | `      &lt;aside className="relative hidden min-h-screen overflow-hidden bg-[#1f2c21] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14"&gt;` |
| 56 | `        &lt;div className="aesthetic-grid absolute inset-0 opacity-30" /&gt;` |
| 57 | `        &lt;Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold"&gt;` |
| 58 | `          &lt;div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10"&gt;` |
| 59 | `            &lt;LogIn className="h-5 w-5 text-emerald-200" /&gt;` |
| 60 | `          &lt;/div&gt;` |
| 61 | `          InterviewAI` |
| 62 | `        &lt;/Link&gt;` |
| 63 | `        &lt;div className="relative z-10 max-w-xl py-12"&gt;` |
| 64 | `          &lt;div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100"&gt;` |
| 65 | `            &lt;Sparkles className="h-3.5 w-3.5" /&gt;` |
| 66 | `            A calmer way to prepare` |
| 67 | `          &lt;/div&gt;` |
| 68 | `          &lt;h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.05em] xl:text-6xl"&gt;` |
| 69 | `            Walk into your next interview ready.` |
| 70 | `          &lt;/h1&gt;` |
| 71 | `          &lt;p className="mt-5 max-w-lg text-base leading-7 text-white/65"&gt;` |
| 72 | `            Practice with realistic questions, find your rhythm, and make every round a little stronger.` |
| 73 | `          &lt;/p&gt;` |
| 74 | `          &lt;div className="mt-9 space-y-3"&gt;` |
| 75 | `            {['Practice at your own pace', 'Get actionable feedback', 'Build confidence with every session'].map((item) =&gt; (` |
| 76 | `              &lt;p key={item} className="flex items-center gap-3 text-sm text-white/80"&gt;` |
| 77 | `                &lt;span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-200"&gt;` |
| 78 | `                  &lt;Check className="h-3 w-3" /&gt;` |
| 79 | `                &lt;/span&gt;` |
| 80 | `                {item}` |
| 81 | `              &lt;/p&gt;` |
| 82 | `            ))}` |
| 83 | `          &lt;/div&gt;` |
| 84 | `        &lt;/div&gt;` |
| 85 | `        &lt;p className="relative z-10 text-xs text-white/45"&gt;Practice with purpose. Interview with confidence.&lt;/p&gt;` |
| 86 | `      &lt;/aside&gt;` |
| 87 | `      &lt;section className="relative flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:justify-center lg:px-12 xl:px-16"&gt;` |
| 88 | `        &lt;div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,.10),transparent_25%),radial-gradient(circle_at_85%_75%,rgba(59,130,246,.06),transparent_24%)] lg:hidden" /&gt;` |
| 89 | `        &lt;Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold lg:hidden"&gt;` |
| 90 | `          &lt;div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10"&gt;` |
| 91 | `            &lt;LogIn className="h-5 w-5 text-primary" /&gt;` |
| 92 | `          &lt;/div&gt;` |
| 93 | `          InterviewAI` |
| 94 | `        &lt;/Link&gt;` |
| 95 | `        &lt;div className="relative z-10 flex flex-1 items-center justify-center py-8 lg:flex-none lg:py-0"&gt;` |
| 96 | `      &lt;Card className="w-full max-w-[440px] border-border/80 bg-card/95 shadow-[0_24px_80px_rgba(15,23,42,.10)] backdrop-blur"&gt;` |
| 97 | `        &lt;CardHeader className="space-y-1 text-center"&gt;` |
| 98 | `          &lt;div className="flex justify-center mb-4"&gt;` |
| 99 | `            &lt;div className="rounded-full bg-primary p-3"&gt;` |
| 100 | `              &lt;LogIn className="h-6 w-6 text-primary-foreground" /&gt;` |
| 101 | `            &lt;/div&gt;` |
| 102 | `          &lt;/div&gt;` |
| 103 | `          &lt;CardTitle className="text-2xl font-bold"&gt;Welcome back&lt;/CardTitle&gt;` |
| 104 | `          &lt;CardDescription&gt;` |
| 105 | `            Sign in to your InterviewAI account` |
| 106 | `          &lt;/CardDescription&gt;` |
| 107 | `        &lt;/CardHeader&gt;` |
| 108 | `        &lt;form onSubmit={handleSubmit}&gt;` |
| 109 | `          &lt;CardContent className="space-y-4"&gt;` |
| 110 | `            {error && (` |
| 111 | `              &lt;Alert variant="destructive"&gt;` |
| 112 | `                &lt;AlertDescription&gt;{error}&lt;/AlertDescription&gt;` |
| 113 | `              &lt;/Alert&gt;` |
| 114 | `            )}` |
| 115 | `            &lt;GoogleAuthButton disabled={isLoading} /&gt;` |
| 116 | `            &lt;div className="relative"&gt;` |
| 117 | `              &lt;div className="absolute inset-0 flex items-center"&gt;` |
| 118 | `                &lt;span className="w-full border-t border-border" /&gt;` |
| 119 | `              &lt;/div&gt;` |
| 120 | `              &lt;div className="relative flex justify-center text-xs uppercase"&gt;` |
| 121 | `                &lt;span className="bg-card px-2 text-muted-foreground"&gt;` |
| 122 | `                  or continue with email` |
| 123 | `                &lt;/span&gt;` |
| 124 | `              &lt;/div&gt;` |
| 125 | `            &lt;/div&gt;` |
| 126 | `            &lt;div className="space-y-2"&gt;` |
| 127 | `              &lt;Label htmlFor="email"&gt;Email&lt;/Label&gt;` |
| 128 | `              &lt;div className="relative"&gt;` |
| 129 | `                &lt;Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /&gt;` |
| 130 | `                &lt;Input` |
| 131 | `                  id="email"` |
| 132 | `                  type="email"` |
| 133 | `                  placeholder="you@example.com"` |
| 134 | `                  value={email}` |
| 135 | `                  onChange={(e) =&gt; setEmail(e.target.value)}` |
| 136 | `                  className="pl-10"` |
| 137 | `                  required` |
| 138 | `                  disabled={isLoading}` |
| 139 | `                  autoComplete="email"` |
| 140 | `                /&gt;` |
| 141 | `              &lt;/div&gt;` |
| 142 | `            &lt;/div&gt;` |
| 143 | `            &lt;div className="space-y-2"&gt;` |
| 144 | `              &lt;Label htmlFor="password"&gt;Password&lt;/Label&gt;` |
| 145 | `              &lt;div className="relative"&gt;` |
| 146 | `                &lt;Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /&gt;` |
| 147 | `                &lt;Input` |
| 148 | `                  id="password"` |
| 149 | `                  type="password"` |
| 150 | `                  placeholder="••••••••"` |
| 151 | `                  value={password}` |
| 152 | `                  onChange={(e) =&gt; setPassword(e.target.value)}` |
| 153 | `                  className="pl-10"` |
| 154 | `                  required` |
| 155 | `                  disabled={isLoading}` |
| 156 | `                  autoComplete="current-password"` |
| 157 | `                /&gt;` |
| 158 | `              &lt;/div&gt;` |
| 159 | `            &lt;/div&gt;` |
| 160 | `          &lt;/CardContent&gt;` |
| 161 | `          &lt;CardFooter className="flex flex-col space-y-4"&gt;` |
| 162 | `            &lt;Button` |
| 163 | `              type="submit"` |
| 164 | `              className="w-full"` |
| 165 | `              disabled={isLoading}` |
| 166 | `            &gt;` |
| 167 | `              {isLoading ? (` |
| 168 | `                &lt;&gt;` |
| 169 | `                  &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 170 | `                  Signing in...` |
| 171 | `                &lt;/&gt;` |
| 172 | `              ) : (` |
| 173 | `                'Sign in'` |
| 174 | `              )}` |
| 175 | `            &lt;/Button&gt;` |
| 176 | `            &lt;p className="text-sm text-center text-muted-foreground"&gt;` |
| 177 | `              Don&apos;t have an account?{' '}` |
| 178 | `              &lt;Link href="/register" className="text-primary hover:underline font-medium"&gt;` |
| 179 | `                Sign up` |
| 180 | `              &lt;/Link&gt;` |
| 181 | `            &lt;/p&gt;` |
| 182 | `          &lt;/CardFooter&gt;` |
| 183 | `        &lt;/form&gt;` |
| 184 | `      &lt;/Card&gt;` |
| 185 | `        &lt;/div&gt;` |
| 186 | `      &lt;/section&gt;` |
| 187 | `    &lt;/div&gt;` |
| 188 | `  );` |
| 189 | `}` |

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
