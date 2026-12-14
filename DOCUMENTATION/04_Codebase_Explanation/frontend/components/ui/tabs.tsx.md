# File: `frontend/components/ui/tabs.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/tabs.tsx`
- Source file line count: 66

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import * as TabsPrimitive from "@radix-ui/react-tabs"` |
| 3 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 8 | Function/export | `Tabs` |
| 21 | Function/export | `TabsList` |
| 37 | Function/export | `TabsTrigger` |
| 53 | Function/export | `TabsContent` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import * as React from "react"` |
| 4 | `import * as TabsPrimitive from "@radix-ui/react-tabs"` |
| 5 | `` |
| 6 | `import { cn } from "@/lib/utils"` |
| 7 | `` |
| 8 | `function Tabs({` |
| 9 | `  className,` |
| 10 | `  ...props` |
| 11 | `}: React.ComponentProps&lt;typeof TabsPrimitive.Root&gt;) {` |
| 12 | `  return (` |
| 13 | `    &lt;TabsPrimitive.Root` |
| 14 | `      data-slot="tabs"` |
| 15 | `      className={cn("flex flex-col gap-2", className)}` |
| 16 | `      {...props}` |
| 17 | `    /&gt;` |
| 18 | `  )` |
| 19 | `}` |
| 20 | `` |
| 21 | `function TabsList({` |
| 22 | `  className,` |
| 23 | `  ...props` |
| 24 | `}: React.ComponentProps&lt;typeof TabsPrimitive.List&gt;) {` |
| 25 | `  return (` |
| 26 | `    &lt;TabsPrimitive.List` |
| 27 | `      data-slot="tabs-list"` |
| 28 | `      className={cn(` |
| 29 | `        "bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]",` |
| 30 | `        className` |
| 31 | `      )}` |
| 32 | `      {...props}` |
| 33 | `    /&gt;` |
| 34 | `  )` |
| 35 | `}` |
| 36 | `` |
| 37 | `function TabsTrigger({` |
| 38 | `  className,` |
| 39 | `  ...props` |
| 40 | `}: React.ComponentProps&lt;typeof TabsPrimitive.Trigger&gt;) {` |
| 41 | `  return (` |
| 42 | `    &lt;TabsPrimitive.Trigger` |
| 43 | `      data-slot="tabs-trigger"` |
| 44 | `      className={cn(` |
| 45 | `        "data-[state=active]:bg-background dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focu` |
| 46 | `        className` |
| 47 | `      )}` |
| 48 | `      {...props}` |
| 49 | `    /&gt;` |
| 50 | `  )` |
| 51 | `}` |
| 52 | `` |
| 53 | `function TabsContent({` |
| 54 | `  className,` |
| 55 | `  ...props` |
| 56 | `}: React.ComponentProps&lt;typeof TabsPrimitive.Content&gt;) {` |
| 57 | `  return (` |
| 58 | `    &lt;TabsPrimitive.Content` |
| 59 | `      data-slot="tabs-content"` |
| 60 | `      className={cn("flex-1 outline-none", className)}` |
| 61 | `      {...props}` |
| 62 | `    /&gt;` |
| 63 | `  )` |
| 64 | `}` |
| 65 | `` |
| 66 | `export { Tabs, TabsList, TabsTrigger, TabsContent }` |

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
