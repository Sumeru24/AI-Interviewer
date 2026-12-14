# File: `frontend/components/ui/collapsible.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/collapsible.tsx`
- Source file line count: 35

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"` |
| 3 | `import { ChevronDown } from "lucide-react"` |
| 4 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| - | - | No named classes/functions detected |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import * as React from "react"` |
| 4 | `import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"` |
| 5 | `import { ChevronDown } from "lucide-react"` |
| 6 | `import { cn } from "@/lib/utils"` |
| 7 | `` |
| 8 | `const Collapsible = CollapsiblePrimitive.Root` |
| 9 | `` |
| 10 | `const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger` |
| 11 | `` |
| 12 | `const CollapsibleContent = CollapsiblePrimitive.CollapsibleContent` |
| 13 | `` |
| 14 | `const CollapsibleHeader = React.forwardRef&lt;` |
| 15 | `  React.ElementRef&lt;typeof CollapsibleTrigger&gt;,` |
| 16 | `  React.ComponentPropsWithoutRef&lt;typeof CollapsibleTrigger&gt; & {` |
| 17 | `    asChild?: boolean;` |
| 18 | `  }` |
| 19 | `&gt;(({ className, children, ...props }, ref) =&gt; (` |
| 20 | `  &lt;CollapsibleTrigger` |
| 21 | `    ref={ref}` |
| 22 | `    className={cn(` |
| 23 | `      "flex w-full items-center justify-between rounded-lg transition-colors hover:bg-muted/50 px-4 py-3 text-left font-medium group",` |
| 24 | `      className` |
| 25 | `    )}` |
| 26 | `    {...props}` |
| 27 | `  &gt;` |
| 28 | `    {children}` |
| 29 | `    &lt;ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" /&gt;` |
| 30 | `  &lt;/CollapsibleTrigger&gt;` |
| 31 | `))` |
| 32 | `CollapsibleHeader.displayName = "CollapsibleHeader"` |
| 33 | `` |
| 34 | `export { Collapsible, CollapsibleTrigger, CollapsibleContent, CollapsibleHeader }` |
| 35 | `` |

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
