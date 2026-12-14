# File: `frontend/components/ui/card.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/card.tsx`
- Source file line count: 92

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 5 | Function/export | `Card` |
| 18 | Function/export | `CardHeader` |
| 31 | Function/export | `CardTitle` |
| 41 | Function/export | `CardDescription` |
| 51 | Function/export | `CardAction` |
| 64 | Function/export | `CardContent` |
| 74 | Function/export | `CardFooter` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `` |
| 3 | `import { cn } from "@/lib/utils"` |
| 4 | `` |
| 5 | `function Card({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 6 | `  return (` |
| 7 | `    &lt;div` |
| 8 | `      data-slot="card"` |
| 9 | `      className={cn(` |
| 10 | `        "bg-card text-card-foreground flex flex-col gap-6 rounded-2xl border border-border/80 py-6 shadow-[0_1px_0_rgba(15,23,42,0.03)]",` |
| 11 | `        className` |
| 12 | `      )}` |
| 13 | `      {...props}` |
| 14 | `    /&gt;` |
| 15 | `  )` |
| 16 | `}` |
| 17 | `` |
| 18 | `function CardHeader({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 19 | `  return (` |
| 20 | `    &lt;div` |
| 21 | `      data-slot="card-header"` |
| 22 | `      className={cn(` |
| 23 | `        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",` |
| 24 | `        className` |
| 25 | `      )}` |
| 26 | `      {...props}` |
| 27 | `    /&gt;` |
| 28 | `  )` |
| 29 | `}` |
| 30 | `` |
| 31 | `function CardTitle({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 32 | `  return (` |
| 33 | `    &lt;div` |
| 34 | `      data-slot="card-title"` |
| 35 | `      className={cn("leading-none font-semibold", className)}` |
| 36 | `      {...props}` |
| 37 | `    /&gt;` |
| 38 | `  )` |
| 39 | `}` |
| 40 | `` |
| 41 | `function CardDescription({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 42 | `  return (` |
| 43 | `    &lt;div` |
| 44 | `      data-slot="card-description"` |
| 45 | `      className={cn("text-muted-foreground text-sm", className)}` |
| 46 | `      {...props}` |
| 47 | `    /&gt;` |
| 48 | `  )` |
| 49 | `}` |
| 50 | `` |
| 51 | `function CardAction({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 52 | `  return (` |
| 53 | `    &lt;div` |
| 54 | `      data-slot="card-action"` |
| 55 | `      className={cn(` |
| 56 | `        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",` |
| 57 | `        className` |
| 58 | `      )}` |
| 59 | `      {...props}` |
| 60 | `    /&gt;` |
| 61 | `  )` |
| 62 | `}` |
| 63 | `` |
| 64 | `function CardContent({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 65 | `  return (` |
| 66 | `    &lt;div` |
| 67 | `      data-slot="card-content"` |
| 68 | `      className={cn("px-6", className)}` |
| 69 | `      {...props}` |
| 70 | `    /&gt;` |
| 71 | `  )` |
| 72 | `}` |
| 73 | `` |
| 74 | `function CardFooter({ className, ...props }: React.ComponentProps&lt;"div"&gt;) {` |
| 75 | `  return (` |
| 76 | `    &lt;div` |
| 77 | `      data-slot="card-footer"` |
| 78 | `      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}` |
| 79 | `      {...props}` |
| 80 | `    /&gt;` |
| 81 | `  )` |
| 82 | `}` |
| 83 | `` |
| 84 | `export {` |
| 85 | `  Card,` |
| 86 | `  CardHeader,` |
| 87 | `  CardFooter,` |
| 88 | `  CardTitle,` |
| 89 | `  CardAction,` |
| 90 | `  CardDescription,` |
| 91 | `  CardContent,` |
| 92 | `}` |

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
