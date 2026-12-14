# File: `frontend/components/auth/google-auth-button.tsx`

## 1. File Path

- Repository path: `frontend/components/auth/google-auth-button.tsx`
- Source file line count: 88

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useState } from 'react';` |
| 2 | `import { Loader2 } from 'lucide-react';` |
| 3 | `import { Button } from '@/components/ui/button';` |
| 4 | `import { authApi } from '@/lib/api/auth';` |
| 5 | `import { cn } from '@/lib/utils';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 16 | Function/export | `GoogleLogo` |
| 44 | Function/export | `GoogleAuthButton` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useState } from 'react';` |
| 4 | `import { Loader2 } from 'lucide-react';` |
| 5 | `` |
| 6 | `import { Button } from '@/components/ui/button';` |
| 7 | `import { authApi } from '@/lib/api/auth';` |
| 8 | `import { cn } from '@/lib/utils';` |
| 9 | `` |
| 10 | `interface GoogleAuthButtonProps {` |
| 11 | `  nextPath?: string;` |
| 12 | `  disabled?: boolean;` |
| 13 | `  className?: string;` |
| 14 | `}` |
| 15 | `` |
| 16 | `function GoogleLogo() {` |
| 17 | `  return (` |
| 18 | `    &lt;svg` |
| 19 | `      aria-hidden="true"` |
| 20 | `      className="h-[18px] w-[18px] shrink-0"` |
| 21 | `      viewBox="0 0 18 18"` |
| 22 | `      focusable="false"` |
| 23 | `    &gt;` |
| 24 | `      &lt;path` |
| 25 | `        fill="#4285F4"` |
| 26 | `        d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.614Z"` |
| 27 | `      /&gt;` |
| 28 | `      &lt;path` |
| 29 | `        fill="#34A853"` |
| 30 | `        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.258c-.806.54-1.834.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A9 9 0 0 0 9 18Z"` |
| 31 | `      /&gt;` |
| 32 | `      &lt;path` |
| 33 | `        fill="#FBBC05"` |
| 34 | `        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A9 9 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"` |
| 35 | `      /&gt;` |
| 36 | `      &lt;path` |
| 37 | `        fill="#EA4335"` |
| 38 | `        d="M9 3.58c1.321 0 2.508.454 3.44 1.346l2.582-2.582C13.464.892 11.426 0 9 0A9 9 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"` |
| 39 | `      /&gt;` |
| 40 | `    &lt;/svg&gt;` |
| 41 | `  );` |
| 42 | `}` |
| 43 | `` |
| 44 | `export function GoogleAuthButton({` |
| 45 | `  nextPath = '/dashboard',` |
| 46 | `  disabled = false,` |
| 47 | `  className,` |
| 48 | `}: GoogleAuthButtonProps) {` |
| 49 | `  const [isConnecting, setIsConnecting] = useState(false);` |
| 50 | `` |
| 51 | `  const handleClick = () =&gt; {` |
| 52 | `    if (isConnecting \|\| disabled) return;` |
| 53 | `    setIsConnecting(true);` |
| 54 | `    window.location.assign(authApi.googleLoginUrl(nextPath));` |
| 55 | `  };` |
| 56 | `` |
| 57 | `  return (` |
| 58 | `    &lt;Button` |
| 59 | `      type="button"` |
| 60 | `      variant="outline"` |
| 61 | `      size="lg"` |
| 62 | `      aria-label="Continue with Google"` |
| 63 | `      aria-busy={isConnecting}` |
| 64 | `      disabled={disabled \|\| isConnecting}` |
| 65 | `      onClick={handleClick}` |
| 66 | `      className={cn(` |
| 67 | `        'h-11 w-full rounded-full border-[#dadce0] bg-white px-4 text-[#3c4043]',` |
| 68 | `        'shadow-none hover:bg-[#f8f9fa] hover:text-[#202124]',` |
| 69 | `        'focus-visible:border-[#dadce0] focus-visible:ring-[#4285f4]/30',` |
| 70 | `        'dark:border-[#5f6368] dark:bg-[#131314] dark:text-[#e3e3e3]',` |
| 71 | `        'dark:hover:bg-[#1f1f1f] dark:hover:text-white',` |
| 72 | `        className` |
| 73 | `      )}` |
| 74 | `    &gt;` |
| 75 | `      {isConnecting ? (` |
| 76 | `        &lt;&gt;` |
| 77 | `          &lt;Loader2 className="h-4 w-4 animate-spin" /&gt;` |
| 78 | `          Connecting to Google...` |
| 79 | `        &lt;/&gt;` |
| 80 | `      ) : (` |
| 81 | `        &lt;&gt;` |
| 82 | `          &lt;GoogleLogo /&gt;` |
| 83 | `          Continue with Google` |
| 84 | `        &lt;/&gt;` |
| 85 | `      )}` |
| 86 | `    &lt;/Button&gt;` |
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
