# File: `frontend/components/ui/badge.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/badge.tsx`
- Source file line count: 46

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import { Slot } from "@radix-ui/react-slot"` |
| 3 | `import { cva, type VariantProps } from "class-variance-authority"` |
| 4 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 28 | Function/export | `Badge` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import { Slot } from "@radix-ui/react-slot"` |
| 3 | `import { cva, type VariantProps } from "class-variance-authority"` |
| 4 | `` |
| 5 | `import { cn } from "@/lib/utils"` |
| 6 | `` |
| 7 | `const badgeVariants = cva(` |
| 8 | `  "inline-flex items-center justify-center rounded-full border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&&gt;svg]:size-3 gap-1 [&&gt;svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",` |
| 9 | `  {` |
| 10 | `    variants: {` |
| 11 | `      variant: {` |
| 12 | `        default:` |
| 13 | `          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",` |
| 14 | `        secondary:` |
| 15 | `          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",` |
| 16 | `        destructive:` |
| 17 | `          "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",` |
| 18 | `        outline:` |
| 19 | `          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",` |
| 20 | `      },` |
| 21 | `    },` |
| 22 | `    defaultVariants: {` |
| 23 | `      variant: "default",` |
| 24 | `    },` |
| 25 | `  }` |
| 26 | `)` |
| 27 | `` |
| 28 | `function Badge({` |
| 29 | `  className,` |
| 30 | `  variant,` |
| 31 | `  asChild = false,` |
| 32 | `  ...props` |
| 33 | `}: React.ComponentProps&lt;"span"&gt; &` |
| 34 | `  VariantProps&lt;typeof badgeVariants&gt; & { asChild?: boolean }) {` |
| 35 | `  const Comp = asChild ? Slot : "span"` |
| 36 | `` |
| 37 | `  return (` |
| 38 | `    &lt;Comp` |
| 39 | `      data-slot="badge"` |
| 40 | `      className={cn(badgeVariants({ variant }), className)}` |
| 41 | `      {...props}` |
| 42 | `    /&gt;` |
| 43 | `  )` |
| 44 | `}` |
| 45 | `` |
| 46 | `export { Badge, badgeVariants }` |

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
