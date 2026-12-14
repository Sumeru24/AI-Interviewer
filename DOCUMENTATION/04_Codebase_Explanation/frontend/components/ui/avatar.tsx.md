# File: `frontend/components/ui/avatar.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/avatar.tsx`
- Source file line count: 53

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import * as AvatarPrimitive from "@radix-ui/react-avatar"` |
| 3 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 8 | Function/export | `Avatar` |
| 24 | Function/export | `AvatarImage` |
| 37 | Function/export | `AvatarFallback` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import * as React from "react"` |
| 4 | `import * as AvatarPrimitive from "@radix-ui/react-avatar"` |
| 5 | `` |
| 6 | `import { cn } from "@/lib/utils"` |
| 7 | `` |
| 8 | `function Avatar({` |
| 9 | `  className,` |
| 10 | `  ...props` |
| 11 | `}: React.ComponentProps&lt;typeof AvatarPrimitive.Root&gt;) {` |
| 12 | `  return (` |
| 13 | `    &lt;AvatarPrimitive.Root` |
| 14 | `      data-slot="avatar"` |
| 15 | `      className={cn(` |
| 16 | `        "relative flex size-8 shrink-0 overflow-hidden rounded-full",` |
| 17 | `        className` |
| 18 | `      )}` |
| 19 | `      {...props}` |
| 20 | `    /&gt;` |
| 21 | `  )` |
| 22 | `}` |
| 23 | `` |
| 24 | `function AvatarImage({` |
| 25 | `  className,` |
| 26 | `  ...props` |
| 27 | `}: React.ComponentProps&lt;typeof AvatarPrimitive.Image&gt;) {` |
| 28 | `  return (` |
| 29 | `    &lt;AvatarPrimitive.Image` |
| 30 | `      data-slot="avatar-image"` |
| 31 | `      className={cn("aspect-square size-full", className)}` |
| 32 | `      {...props}` |
| 33 | `    /&gt;` |
| 34 | `  )` |
| 35 | `}` |
| 36 | `` |
| 37 | `function AvatarFallback({` |
| 38 | `  className,` |
| 39 | `  ...props` |
| 40 | `}: React.ComponentProps&lt;typeof AvatarPrimitive.Fallback&gt;) {` |
| 41 | `  return (` |
| 42 | `    &lt;AvatarPrimitive.Fallback` |
| 43 | `      data-slot="avatar-fallback"` |
| 44 | `      className={cn(` |
| 45 | `        "bg-muted flex size-full items-center justify-center rounded-full",` |
| 46 | `        className` |
| 47 | `      )}` |
| 48 | `      {...props}` |
| 49 | `    /&gt;` |
| 50 | `  )` |
| 51 | `}` |
| 52 | `` |
| 53 | `export { Avatar, AvatarImage, AvatarFallback }` |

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
