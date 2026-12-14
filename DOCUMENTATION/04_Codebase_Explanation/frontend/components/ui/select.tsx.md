# File: `frontend/components/ui/select.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/select.tsx`
- Source file line count: 190

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import * as SelectPrimitive from "@radix-ui/react-select"` |
| 3 | `import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"` |
| 4 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 9 | Function/export | `Select` |
| 15 | Function/export | `SelectGroup` |
| 21 | Function/export | `SelectValue` |
| 27 | Function/export | `SelectTrigger` |
| 53 | Function/export | `SelectContent` |
| 90 | Function/export | `SelectLabel` |
| 103 | Function/export | `SelectItem` |
| 130 | Function/export | `SelectSeparator` |
| 143 | Function/export | `SelectScrollUpButton` |
| 161 | Function/export | `SelectScrollDownButton` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import * as React from "react"` |
| 4 | `import * as SelectPrimitive from "@radix-ui/react-select"` |
| 5 | `import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"` |
| 6 | `` |
| 7 | `import { cn } from "@/lib/utils"` |
| 8 | `` |
| 9 | `function Select({` |
| 10 | `  ...props` |
| 11 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Root&gt;) {` |
| 12 | `  return &lt;SelectPrimitive.Root data-slot="select" {...props} /&gt;` |
| 13 | `}` |
| 14 | `` |
| 15 | `function SelectGroup({` |
| 16 | `  ...props` |
| 17 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Group&gt;) {` |
| 18 | `  return &lt;SelectPrimitive.Group data-slot="select-group" {...props} /&gt;` |
| 19 | `}` |
| 20 | `` |
| 21 | `function SelectValue({` |
| 22 | `  ...props` |
| 23 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Value&gt;) {` |
| 24 | `  return &lt;SelectPrimitive.Value data-slot="select-value" {...props} /&gt;` |
| 25 | `}` |
| 26 | `` |
| 27 | `function SelectTrigger({` |
| 28 | `  className,` |
| 29 | `  size = "default",` |
| 30 | `  children,` |
| 31 | `  ...props` |
| 32 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Trigger&gt; & {` |
| 33 | `  size?: "sm" \| "default"` |
| 34 | `}) {` |
| 35 | `  return (` |
| 36 | `    &lt;SelectPrimitive.Trigger` |
| 37 | `      data-slot="select-trigger"` |
| 38 | `      data-size={size}` |
| 39 | `      className={cn(` |
| 40 | `        "border-input data-[placeholder]:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex w-fit items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3` |
| 41 | `        className` |
| 42 | `      )}` |
| 43 | `      {...props}` |
| 44 | `    &gt;` |
| 45 | `      {children}` |
| 46 | `      &lt;SelectPrimitive.Icon asChild&gt;` |
| 47 | `        &lt;ChevronDownIcon className="size-4 opacity-50" /&gt;` |
| 48 | `      &lt;/SelectPrimitive.Icon&gt;` |
| 49 | `    &lt;/SelectPrimitive.Trigger&gt;` |
| 50 | `  )` |
| 51 | `}` |
| 52 | `` |
| 53 | `function SelectContent({` |
| 54 | `  className,` |
| 55 | `  children,` |
| 56 | `  position = "item-aligned",` |
| 57 | `  align = "center",` |
| 58 | `  ...props` |
| 59 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Content&gt;) {` |
| 60 | `  return (` |
| 61 | `    &lt;SelectPrimitive.Portal&gt;` |
| 62 | `      &lt;SelectPrimitive.Content` |
| 63 | `        data-slot="select-content"` |
| 64 | `        className={cn(` |
| 65 | `          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-o` |
| 66 | `          position === "popper" &&` |
| 67 | `            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",` |
| 68 | `          className` |
| 69 | `        )}` |
| 70 | `        position={position}` |
| 71 | `        align={align}` |
| 72 | `        {...props}` |
| 73 | `      &gt;` |
| 74 | `        &lt;SelectScrollUpButton /&gt;` |
| 75 | `        &lt;SelectPrimitive.Viewport` |
| 76 | `          className={cn(` |
| 77 | `            "p-1",` |
| 78 | `            position === "popper" &&` |
| 79 | `              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1"` |
| 80 | `          )}` |
| 81 | `        &gt;` |
| 82 | `          {children}` |
| 83 | `        &lt;/SelectPrimitive.Viewport&gt;` |
| 84 | `        &lt;SelectScrollDownButton /&gt;` |
| 85 | `      &lt;/SelectPrimitive.Content&gt;` |
| 86 | `    &lt;/SelectPrimitive.Portal&gt;` |
| 87 | `  )` |
| 88 | `}` |
| 89 | `` |
| 90 | `function SelectLabel({` |
| 91 | `  className,` |
| 92 | `  ...props` |
| 93 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Label&gt;) {` |
| 94 | `  return (` |
| 95 | `    &lt;SelectPrimitive.Label` |
| 96 | `      data-slot="select-label"` |
| 97 | `      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}` |
| 98 | `      {...props}` |
| 99 | `    /&gt;` |
| 100 | `  )` |
| 101 | `}` |
| 102 | `` |
| 103 | `function SelectItem({` |
| 104 | `  className,` |
| 105 | `  children,` |
| 106 | `  ...props` |
| 107 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Item&gt;) {` |
| 108 | `  return (` |
| 109 | `    &lt;SelectPrimitive.Item` |
| 110 | `      data-slot="select-item"` |
| 111 | `      className={cn(` |
| 112 | `        "focus:bg-accent focus:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",` |
| 113 | `        className` |
| 114 | `      )}` |
| 115 | `      {...props}` |
| 116 | `    &gt;` |
| 117 | `      &lt;span` |
| 118 | `        data-slot="select-item-indicator"` |
| 119 | `        className="absolute right-2 flex size-3.5 items-center justify-center"` |
| 120 | `      &gt;` |
| 121 | `        &lt;SelectPrimitive.ItemIndicator&gt;` |
| 122 | `          &lt;CheckIcon className="size-4" /&gt;` |
| 123 | `        &lt;/SelectPrimitive.ItemIndicator&gt;` |
| 124 | `      &lt;/span&gt;` |
| 125 | `      &lt;SelectPrimitive.ItemText&gt;{children}&lt;/SelectPrimitive.ItemText&gt;` |
| 126 | `    &lt;/SelectPrimitive.Item&gt;` |
| 127 | `  )` |
| 128 | `}` |
| 129 | `` |
| 130 | `function SelectSeparator({` |
| 131 | `  className,` |
| 132 | `  ...props` |
| 133 | `}: React.ComponentProps&lt;typeof SelectPrimitive.Separator&gt;) {` |
| 134 | `  return (` |
| 135 | `    &lt;SelectPrimitive.Separator` |
| 136 | `      data-slot="select-separator"` |
| 137 | `      className={cn("bg-border pointer-events-none -mx-1 my-1 h-px", className)}` |
| 138 | `      {...props}` |
| 139 | `    /&gt;` |
| 140 | `  )` |
| 141 | `}` |
| 142 | `` |
| 143 | `function SelectScrollUpButton({` |
| 144 | `  className,` |
| 145 | `  ...props` |
| 146 | `}: React.ComponentProps&lt;typeof SelectPrimitive.ScrollUpButton&gt;) {` |
| 147 | `  return (` |
| 148 | `    &lt;SelectPrimitive.ScrollUpButton` |
| 149 | `      data-slot="select-scroll-up-button"` |
| 150 | `      className={cn(` |
| 151 | `        "flex cursor-default items-center justify-center py-1",` |
| 152 | `        className` |
| 153 | `      )}` |
| 154 | `      {...props}` |
| 155 | `    &gt;` |
| 156 | `      &lt;ChevronUpIcon className="size-4" /&gt;` |
| 157 | `    &lt;/SelectPrimitive.ScrollUpButton&gt;` |
| 158 | `  )` |
| 159 | `}` |
| 160 | `` |
| 161 | `function SelectScrollDownButton({` |
| 162 | `  className,` |
| 163 | `  ...props` |
| 164 | `}: React.ComponentProps&lt;typeof SelectPrimitive.ScrollDownButton&gt;) {` |
| 165 | `  return (` |
| 166 | `    &lt;SelectPrimitive.ScrollDownButton` |
| 167 | `      data-slot="select-scroll-down-button"` |
| 168 | `      className={cn(` |
| 169 | `        "flex cursor-default items-center justify-center py-1",` |
| 170 | `        className` |
| 171 | `      )}` |
| 172 | `      {...props}` |
| 173 | `    &gt;` |
| 174 | `      &lt;ChevronDownIcon className="size-4" /&gt;` |
| 175 | `    &lt;/SelectPrimitive.ScrollDownButton&gt;` |
| 176 | `  )` |
| 177 | `}` |
| 178 | `` |
| 179 | `export {` |
| 180 | `  Select,` |
| 181 | `  SelectContent,` |
| 182 | `  SelectGroup,` |
| 183 | `  SelectItem,` |
| 184 | `  SelectLabel,` |
| 185 | `  SelectScrollDownButton,` |
| 186 | `  SelectScrollUpButton,` |
| 187 | `  SelectSeparator,` |
| 188 | `  SelectTrigger,` |
| 189 | `  SelectValue,` |
| 190 | `}` |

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
