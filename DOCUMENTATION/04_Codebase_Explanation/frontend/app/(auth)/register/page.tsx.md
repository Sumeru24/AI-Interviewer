# File: `frontend/app/(auth)/register/page.tsx`

## 1. File Path

- Repository path: `frontend/app/(auth)/register/page.tsx`
- Source file line count: 236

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
| 12 | `import { Loader2, Mail, Lock, User, UserPlus, Sparkles, Check } from 'lucide-react';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 16 | Function/export | `RegisterPage` |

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
| 14 | `import { Loader2, Mail, Lock, User, UserPlus, Sparkles, Check } from 'lucide-react';` |
| 15 | `` |
| 16 | `export default function RegisterPage() {` |
| 17 | `  const router = useRouter();` |
| 18 | `  const { register, isLoading } = useAuthStore();` |
| 19 | `  const [formData, setFormData] = useState({` |
| 20 | `    fullName: '',` |
| 21 | `    email: '',` |
| 22 | `    password: '',` |
| 23 | `    confirmPassword: '',` |
| 24 | `  });` |
| 25 | `  const [error, setError] = useState&lt;string \| null&gt;(null);` |
| 26 | `` |
| 27 | `  // The Google callback sends failures to /login, but keep this page resilient` |
| 28 | `  // if it is ever linked with an error code as well.` |
| 29 | `  useEffect(() =&gt; {` |
| 30 | `    if (typeof window === 'undefined') return;` |
| 31 | `` |
| 32 | `    const params = new URLSearchParams(window.location.search);` |
| 33 | `    const code = params.get('error');` |
| 34 | `    if (!code) return;` |
| 35 | `` |
| 36 | `    const message = getAuthErrorMessage(code);` |
| 37 | `    window.history.replaceState({}, '', window.location.pathname);` |
| 38 | `` |
| 39 | `    const timer = window.setTimeout(() =&gt; setError(message), 0);` |
| 40 | `    return () =&gt; window.clearTimeout(timer);` |
| 41 | `  }, []);` |
| 42 | `` |
| 43 | `  const handleSubmit = async (e: React.FormEvent) =&gt; {` |
| 44 | `    e.preventDefault();` |
| 45 | `    setError(null);` |
| 46 | `` |
| 47 | `    if (formData.password !== formData.confirmPassword) {` |
| 48 | `      setError('Passwords do not match');` |
| 49 | `      return;` |
| 50 | `    }` |
| 51 | `` |
| 52 | `    if (formData.password.length &lt; 8) {` |
| 53 | `      setError('Password must be at least 8 characters');` |
| 54 | `      return;` |
| 55 | `    }` |
| 56 | `` |
| 57 | `    try {` |
| 58 | `      await register(formData.email, formData.password, formData.fullName);` |
| 59 | `      router.push('/dashboard');` |
| 60 | `    } catch (err) {` |
| 61 | `      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');` |
| 62 | `    }` |
| 63 | `  };` |
| 64 | `` |
| 65 | `  return (` |
| 66 | `    &lt;div className="relative min-h-screen overflow-hidden bg-[#f4f2ea] lg:grid lg:grid-cols-[1.05fr_.95fr]"&gt;` |
| 67 | `      &lt;aside className="relative hidden min-h-screen overflow-hidden bg-[#1f2c21] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14"&gt;` |
| 68 | `        &lt;div className="aesthetic-grid absolute inset-0 opacity-30" /&gt;` |
| 69 | `        &lt;Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold"&gt;` |
| 70 | `          &lt;div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10"&gt;` |
| 71 | `            &lt;UserPlus className="h-5 w-5 text-emerald-200" /&gt;` |
| 72 | `          &lt;/div&gt;` |
| 73 | `          InterviewAI` |
| 74 | `        &lt;/Link&gt;` |
| 75 | `        &lt;div className="relative z-10 max-w-xl py-12"&gt;` |
| 76 | `          &lt;div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100"&gt;` |
| 77 | `            &lt;Sparkles className="h-3.5 w-3.5" /&gt;` |
| 78 | `            Start with one practice round` |
| 79 | `          &lt;/div&gt;` |
| 80 | `          &lt;h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.05em] xl:text-6xl"&gt;` |
| 81 | `            Your next opportunity deserves your best.` |
| 82 | `          &lt;/h1&gt;` |
| 83 | `          &lt;p className="mt-5 max-w-lg text-base leading-7 text-white/65"&gt;` |
| 84 | `            Build a simple practice habit. Prepare for the role, answer with confidence, and learn from every session.` |
| 85 | `          &lt;/p&gt;` |
| 86 | `          &lt;div className="mt-9 space-y-3"&gt;` |
| 87 | `            {['Personalized interview practice', 'Voice and technical sessions', 'Feedback to guide your next attempt'].map((item) =&gt; (` |
| 88 | `              &lt;p key={item} className="flex items-center gap-3 text-sm text-white/80"&gt;` |
| 89 | `                &lt;span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-200"&gt;` |
| 90 | `                  &lt;Check className="h-3 w-3" /&gt;` |
| 91 | `                &lt;/span&gt;` |
| 92 | `                {item}` |
| 93 | `              &lt;/p&gt;` |
| 94 | `            ))}` |
| 95 | `          &lt;/div&gt;` |
| 96 | `        &lt;/div&gt;` |
| 97 | `        &lt;p className="relative z-10 text-xs text-white/45"&gt;Practice with purpose. Interview with confidence.&lt;/p&gt;` |
| 98 | `      &lt;/aside&gt;` |
| 99 | `      &lt;section className="relative flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:justify-center lg:px-12 xl:px-16"&gt;` |
| 100 | `        &lt;div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,.10),transparent_25%),radial-gradient(circle_at_85%_75%,rgba(59,130,246,.06),transparent_24%)] lg:hidden" /&gt;` |
| 101 | `        &lt;Link href="/" className="relative z-10 flex w-fit items-center gap-2 text-sm font-semibold lg:hidden"&gt;` |
| 102 | `          &lt;div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10"&gt;` |
| 103 | `            &lt;UserPlus className="h-5 w-5 text-primary" /&gt;` |
| 104 | `          &lt;/div&gt;` |
| 105 | `          InterviewAI` |
| 106 | `        &lt;/Link&gt;` |
| 107 | `        &lt;div className="relative z-10 flex flex-1 items-center justify-center py-8 lg:flex-none lg:py-0"&gt;` |
| 108 | `      &lt;Card className="w-full max-w-[440px] border-border/80 bg-card/95 shadow-[0_24px_80px_rgba(15,23,42,.10)] backdrop-blur"&gt;` |
| 109 | `        &lt;CardHeader className="space-y-1 text-center"&gt;` |
| 110 | `          &lt;div className="flex justify-center mb-4"&gt;` |
| 111 | `            &lt;div className="rounded-full bg-primary p-3"&gt;` |
| 112 | `              &lt;UserPlus className="h-6 w-6 text-primary-foreground" /&gt;` |
| 113 | `            &lt;/div&gt;` |
| 114 | `          &lt;/div&gt;` |
| 115 | `          &lt;CardTitle className="text-2xl font-bold"&gt;Create an account&lt;/CardTitle&gt;` |
| 116 | `          &lt;CardDescription&gt;` |
| 117 | `            Get started with InterviewAI today` |
| 118 | `          &lt;/CardDescription&gt;` |
| 119 | `        &lt;/CardHeader&gt;` |
| 120 | `        &lt;form onSubmit={handleSubmit}&gt;` |
| 121 | `          &lt;CardContent className="space-y-4"&gt;` |
| 122 | `            {error && (` |
| 123 | `              &lt;Alert variant="destructive"&gt;` |
| 124 | `                &lt;AlertDescription&gt;{error}&lt;/AlertDescription&gt;` |
| 125 | `              &lt;/Alert&gt;` |
| 126 | `            )}` |
| 127 | `            &lt;GoogleAuthButton disabled={isLoading} /&gt;` |
| 128 | `            &lt;div className="relative"&gt;` |
| 129 | `              &lt;div className="absolute inset-0 flex items-center"&gt;` |
| 130 | `                &lt;span className="w-full border-t border-border" /&gt;` |
| 131 | `              &lt;/div&gt;` |
| 132 | `              &lt;div className="relative flex justify-center text-xs uppercase"&gt;` |
| 133 | `                &lt;span className="bg-card px-2 text-muted-foreground"&gt;` |
| 134 | `                  or sign up with email` |
| 135 | `                &lt;/span&gt;` |
| 136 | `              &lt;/div&gt;` |
| 137 | `            &lt;/div&gt;` |
| 138 | `            &lt;div className="space-y-2"&gt;` |
| 139 | `              &lt;Label htmlFor="fullName"&gt;Full Name&lt;/Label&gt;` |
| 140 | `              &lt;div className="relative"&gt;` |
| 141 | `                &lt;User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /&gt;` |
| 142 | `                &lt;Input` |
| 143 | `                  id="fullName"` |
| 144 | `                  type="text"` |
| 145 | `                  placeholder="John Doe"` |
| 146 | `                  value={formData.fullName}` |
| 147 | `                  onChange={(e) =&gt; setFormData({ ...formData, fullName: e.target.value })}` |
| 148 | `                  className="pl-10"` |
| 149 | `                  required` |
| 150 | `                  disabled={isLoading}` |
| 151 | `                  autoComplete="name"` |
| 152 | `                /&gt;` |
| 153 | `              &lt;/div&gt;` |
| 154 | `            &lt;/div&gt;` |
| 155 | `            &lt;div className="space-y-2"&gt;` |
| 156 | `              &lt;Label htmlFor="email"&gt;Email&lt;/Label&gt;` |
| 157 | `              &lt;div className="relative"&gt;` |
| 158 | `                &lt;Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /&gt;` |
| 159 | `                &lt;Input` |
| 160 | `                  id="email"` |
| 161 | `                  type="email"` |
| 162 | `                  placeholder="you@example.com"` |
| 163 | `                  value={formData.email}` |
| 164 | `                  onChange={(e) =&gt; setFormData({ ...formData, email: e.target.value })}` |
| 165 | `                  className="pl-10"` |
| 166 | `                  required` |
| 167 | `                  disabled={isLoading}` |
| 168 | `                  autoComplete="email"` |
| 169 | `                /&gt;` |
| 170 | `              &lt;/div&gt;` |
| 171 | `            &lt;/div&gt;` |
| 172 | `            &lt;div className="space-y-2"&gt;` |
| 173 | `              &lt;Label htmlFor="password"&gt;Password&lt;/Label&gt;` |
| 174 | `              &lt;div className="relative"&gt;` |
| 175 | `                &lt;Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /&gt;` |
| 176 | `                &lt;Input` |
| 177 | `                  id="password"` |
| 178 | `                  type="password"` |
| 179 | `                  placeholder="••••••••"` |
| 180 | `                  value={formData.password}` |
| 181 | `                  onChange={(e) =&gt; setFormData({ ...formData, password: e.target.value })}` |
| 182 | `                  className="pl-10"` |
| 183 | `                  required` |
| 184 | `                  disabled={isLoading}` |
| 185 | `                  minLength={8}` |
| 186 | `                  autoComplete="new-password"` |
| 187 | `                /&gt;` |
| 188 | `              &lt;/div&gt;` |
| 189 | `            &lt;/div&gt;` |
| 190 | `            &lt;div className="space-y-2"&gt;` |
| 191 | `              &lt;Label htmlFor="confirmPassword"&gt;Confirm Password&lt;/Label&gt;` |
| 192 | `              &lt;div className="relative"&gt;` |
| 193 | `                &lt;Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /&gt;` |
| 194 | `                &lt;Input` |
| 195 | `                  id="confirmPassword"` |
| 196 | `                  type="password"` |
| 197 | `                  placeholder="••••••••"` |
| 198 | `                  value={formData.confirmPassword}` |
| 199 | `                  onChange={(e) =&gt; setFormData({ ...formData, confirmPassword: e.target.value })}` |
| 200 | `                  className="pl-10"` |
| 201 | `                  required` |
| 202 | `                  disabled={isLoading}` |
| 203 | `                  autoComplete="new-password"` |
| 204 | `                /&gt;` |
| 205 | `              &lt;/div&gt;` |
| 206 | `            &lt;/div&gt;` |
| 207 | `          &lt;/CardContent&gt;` |
| 208 | `          &lt;CardFooter className="flex flex-col space-y-4"&gt;` |
| 209 | `            &lt;Button` |
| 210 | `              type="submit"` |
| 211 | `              className="w-full"` |
| 212 | `              disabled={isLoading}` |
| 213 | `            &gt;` |
| 214 | `              {isLoading ? (` |
| 215 | `                &lt;&gt;` |
| 216 | `                  &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 217 | `                  Creating account...` |
| 218 | `                &lt;/&gt;` |
| 219 | `              ) : (` |
| 220 | `                'Create account'` |
| 221 | `              )}` |
| 222 | `            &lt;/Button&gt;` |
| 223 | `            &lt;p className="text-sm text-center text-muted-foreground"&gt;` |
| 224 | `              Already have an account?{' '}` |
| 225 | `              &lt;Link href="/login" className="text-primary hover:underline font-medium"&gt;` |
| 226 | `                Sign in` |
| 227 | `              &lt;/Link&gt;` |
| 228 | `            &lt;/p&gt;` |
| 229 | `          &lt;/CardFooter&gt;` |
| 230 | `        &lt;/form&gt;` |
| 231 | `      &lt;/Card&gt;` |
| 232 | `        &lt;/div&gt;` |
| 233 | `      &lt;/section&gt;` |
| 234 | `    &lt;/div&gt;` |
| 235 | `  );` |
| 236 | `}` |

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
