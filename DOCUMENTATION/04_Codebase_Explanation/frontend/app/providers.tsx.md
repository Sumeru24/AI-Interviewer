# File: `frontend/app/providers.tsx`

## 1. File Path

- Repository path: `frontend/app/providers.tsx`
- Source file line count: 48

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';` |
| 2 | `import { Toaster } from '@/components/ui/sonner';` |
| 3 | `import { useEffect, useState } from 'react';` |
| 4 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 5 | `import { SESSION_EXPIRED_EVENT } from '@/lib/api/client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 9 | Function/export | `Providers` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';` |
| 4 | `import { Toaster } from '@/components/ui/sonner';` |
| 5 | `import { useEffect, useState } from 'react';` |
| 6 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 7 | `import { SESSION_EXPIRED_EVENT } from '@/lib/api/client';` |
| 8 | `` |
| 9 | `export function Providers({ children }: { children: React.ReactNode }) {` |
| 10 | `  const [queryClient] = useState(` |
| 11 | `    () =&gt;` |
| 12 | `      new QueryClient({` |
| 13 | `        defaultOptions: {` |
| 14 | `          queries: {` |
| 15 | `            staleTime: 60 * 1000, // 1 minute` |
| 16 | `            refetchOnWindowFocus: false,` |
| 17 | `            retry: 1,` |
| 18 | `          },` |
| 19 | `        },` |
| 20 | `      })` |
| 21 | `  );` |
| 22 | `` |
| 23 | `  // Restore the HttpOnly cookie session once the app is running in the browser.` |
| 24 | `  useEffect(() =&gt; {` |
| 25 | `    void useAuthStore.getState().initialize();` |
| 26 | `  }, []);` |
| 27 | `` |
| 28 | `  // Drop all cached user data as soon as the session is no longer valid so a` |
| 29 | `  // different account never sees the previous account's data.` |
| 30 | `  useEffect(() =&gt; {` |
| 31 | `    const handleSessionExpired = () =&gt; {` |
| 32 | `      useAuthStore.getState().clearSession();` |
| 33 | `      queryClient.clear();` |
| 34 | `    };` |
| 35 | `` |
| 36 | `    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);` |
| 37 | `    return () =&gt; {` |
| 38 | `      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);` |
| 39 | `    };` |
| 40 | `  }, [queryClient]);` |
| 41 | `` |
| 42 | `  return (` |
| 43 | `    &lt;QueryClientProvider client={queryClient}&gt;` |
| 44 | `      {children}` |
| 45 | `      &lt;Toaster position="top-right" /&gt;` |
| 46 | `    &lt;/QueryClientProvider&gt;` |
| 47 | `  );` |
| 48 | `}` |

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
