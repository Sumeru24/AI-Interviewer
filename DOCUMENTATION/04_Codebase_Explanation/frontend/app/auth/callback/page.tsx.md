# File: `frontend/app/auth/callback/page.tsx`

## 1. File Path

- Repository path: `frontend/app/auth/callback/page.tsx`
- Source file line count: 88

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
| 4 | `import { Loader2, LogIn } from 'lucide-react';` |
| 5 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 6 | `import { Button } from '@/components/ui/button';` |
| 7 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 12 | Function/export | `safeNextPath` |
| 26 | Function/export | `AuthCallbackPage` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useEffect, useState } from 'react';` |
| 4 | `import { useRouter } from 'next/navigation';` |
| 5 | `import Link from 'next/link';` |
| 6 | `import { Loader2, LogIn } from 'lucide-react';` |
| 7 | `` |
| 8 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 9 | `import { Button } from '@/components/ui/button';` |
| 10 | `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';` |
| 11 | `` |
| 12 | `function safeNextPath(value: string \| null): string {` |
| 13 | `  if (!value) return '/dashboard';` |
| 14 | `  if (!value.startsWith('/') \|\| value.startsWith('//') \|\| value.includes('\\')) {` |
| 15 | `    return '/dashboard';` |
| 16 | `  }` |
| 17 | `  try {` |
| 18 | `    const url = new URL(value, window.location.origin);` |
| 19 | `    if (url.origin !== window.location.origin) return '/dashboard';` |
| 20 | `    return `${url.pathname}${url.search}${url.hash}`;` |
| 21 | `  } catch {` |
| 22 | `    return '/dashboard';` |
| 23 | `  }` |
| 24 | `}` |
| 25 | `` |
| 26 | `export default function AuthCallbackPage() {` |
| 27 | `  const router = useRouter();` |
| 28 | `  const [error, setError] = useState&lt;string \| null&gt;(null);` |
| 29 | `` |
| 30 | `  useEffect(() =&gt; {` |
| 31 | `    let cancelled = false;` |
| 32 | `` |
| 33 | `    const completeSignIn = async () =&gt; {` |
| 34 | `      const params = new URLSearchParams(window.location.search);` |
| 35 | `      const nextPath = safeNextPath(params.get('next'));` |
| 36 | `` |
| 37 | `      const user = await useAuthStore.getState().refreshUser();` |
| 38 | `      if (cancelled) return;` |
| 39 | `` |
| 40 | `      if (user) {` |
| 41 | `        router.replace(nextPath);` |
| 42 | `        router.refresh();` |
| 43 | `      } else {` |
| 44 | `        setError('We could not start your session. Please sign in again.');` |
| 45 | `      }` |
| 46 | `    };` |
| 47 | `` |
| 48 | `    void completeSignIn();` |
| 49 | `` |
| 50 | `    return () =&gt; {` |
| 51 | `      cancelled = true;` |
| 52 | `    };` |
| 53 | `  }, [router]);` |
| 54 | `` |
| 55 | `  return (` |
| 56 | `    &lt;div className="relative flex min-h-screen items-center justify-center bg-[#f4f2ea] p-4"&gt;` |
| 57 | `      &lt;div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,.12),transparent_25%),radial-gradient(circle_at_85%_75%,rgba(59,130,246,.08),transparent_24%)]" /&gt;` |
| 58 | `      &lt;Card className="relative z-10 w-full max-w-md border-border/80 shadow-[0_24px_80px_rgba(15,23,42,.10)]"&gt;` |
| 59 | `        &lt;CardHeader className="space-y-1 text-center"&gt;` |
| 60 | `          &lt;div className="mb-4 flex justify-center"&gt;` |
| 61 | `            &lt;div className="rounded-full bg-primary p-3"&gt;` |
| 62 | `              &lt;LogIn className="h-6 w-6 text-primary-foreground" /&gt;` |
| 63 | `            &lt;/div&gt;` |
| 64 | `          &lt;/div&gt;` |
| 65 | `          &lt;CardTitle className="text-2xl font-bold"&gt;` |
| 66 | `            {error ? 'Sign-in failed' : 'Completing sign-in'}` |
| 67 | `          &lt;/CardTitle&gt;` |
| 68 | `          &lt;CardDescription&gt;` |
| 69 | `            {error` |
| 70 | `              ? error` |
| 71 | `              : 'Securely finishing your Google sign-in...'}` |
| 72 | `          &lt;/CardDescription&gt;` |
| 73 | `        &lt;/CardHeader&gt;` |
| 74 | `        &lt;CardContent&gt;` |
| 75 | `          {error ? (` |
| 76 | `            &lt;Button asChild className="w-full"&gt;` |
| 77 | `              &lt;Link href="/login"&gt;Back to sign in&lt;/Link&gt;` |
| 78 | `            &lt;/Button&gt;` |
| 79 | `          ) : (` |
| 80 | `            &lt;div className="flex items-center justify-center py-2"&gt;` |
| 81 | `              &lt;Loader2 className="h-8 w-8 animate-spin text-primary" /&gt;` |
| 82 | `            &lt;/div&gt;` |
| 83 | `          )}` |
| 84 | `        &lt;/CardContent&gt;` |
| 85 | `      &lt;/Card&gt;` |
| 86 | `    &lt;/div&gt;` |
| 87 | `  );` |
| 88 | `}` |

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
