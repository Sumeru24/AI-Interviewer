# File: `frontend/components/ui/dropdown-menu.tsx`

## 1. File Path

- Repository path: `frontend/components/ui/dropdown-menu.tsx`
- Source file line count: 257

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import * as React from "react"` |
| 2 | `import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"` |
| 3 | `import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"` |
| 4 | `import { cn } from "@/lib/utils"` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 9 | Function/export | `DropdownMenu` |
| 15 | Function/export | `DropdownMenuPortal` |
| 23 | Function/export | `DropdownMenuTrigger` |
| 34 | Function/export | `DropdownMenuContent` |
| 54 | Function/export | `DropdownMenuGroup` |
| 62 | Function/export | `DropdownMenuItem` |
| 85 | Function/export | `DropdownMenuCheckboxItem` |
| 111 | Function/export | `DropdownMenuRadioGroup` |
| 122 | Function/export | `DropdownMenuRadioItem` |
| 146 | Function/export | `DropdownMenuLabel` |
| 166 | Function/export | `DropdownMenuSeparator` |
| 179 | Function/export | `DropdownMenuShortcut` |
| 195 | Function/export | `DropdownMenuSub` |
| 201 | Function/export | `DropdownMenuSubTrigger` |
| 225 | Function/export | `DropdownMenuSubContent` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"use client"` |
| 2 | `` |
| 3 | `import * as React from "react"` |
| 4 | `import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"` |
| 5 | `import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react"` |
| 6 | `` |
| 7 | `import { cn } from "@/lib/utils"` |
| 8 | `` |
| 9 | `function DropdownMenu({` |
| 10 | `  ...props` |
| 11 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Root&gt;) {` |
| 12 | `  return &lt;DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} /&gt;` |
| 13 | `}` |
| 14 | `` |
| 15 | `function DropdownMenuPortal({` |
| 16 | `  ...props` |
| 17 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Portal&gt;) {` |
| 18 | `  return (` |
| 19 | `    &lt;DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} /&gt;` |
| 20 | `  )` |
| 21 | `}` |
| 22 | `` |
| 23 | `function DropdownMenuTrigger({` |
| 24 | `  ...props` |
| 25 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Trigger&gt;) {` |
| 26 | `  return (` |
| 27 | `    &lt;DropdownMenuPrimitive.Trigger` |
| 28 | `      data-slot="dropdown-menu-trigger"` |
| 29 | `      {...props}` |
| 30 | `    /&gt;` |
| 31 | `  )` |
| 32 | `}` |
| 33 | `` |
| 34 | `function DropdownMenuContent({` |
| 35 | `  className,` |
| 36 | `  sideOffset = 4,` |
| 37 | `  ...props` |
| 38 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Content&gt;) {` |
| 39 | `  return (` |
| 40 | `    &lt;DropdownMenuPrimitive.Portal&gt;` |
| 41 | `      &lt;DropdownMenuPrimitive.Content` |
| 42 | `        data-slot="dropdown-menu-content"` |
| 43 | `        sideOffset={sideOffset}` |
| 44 | `        className={cn(` |
| 45 | `          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transf` |
| 46 | `          className` |
| 47 | `        )}` |
| 48 | `        {...props}` |
| 49 | `      /&gt;` |
| 50 | `    &lt;/DropdownMenuPrimitive.Portal&gt;` |
| 51 | `  )` |
| 52 | `}` |
| 53 | `` |
| 54 | `function DropdownMenuGroup({` |
| 55 | `  ...props` |
| 56 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Group&gt;) {` |
| 57 | `  return (` |
| 58 | `    &lt;DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} /&gt;` |
| 59 | `  )` |
| 60 | `}` |
| 61 | `` |
| 62 | `function DropdownMenuItem({` |
| 63 | `  className,` |
| 64 | `  inset,` |
| 65 | `  variant = "default",` |
| 66 | `  ...props` |
| 67 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Item&gt; & {` |
| 68 | `  inset?: boolean` |
| 69 | `  variant?: "default" \| "destructive"` |
| 70 | `}) {` |
| 71 | `  return (` |
| 72 | `    &lt;DropdownMenuPrimitive.Item` |
| 73 | `      data-slot="dropdown-menu-item"` |
| 74 | `      data-inset={inset}` |
| 75 | `      data-variant={variant}` |
| 76 | `      className={cn(` |
| 77 | `        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-non` |
| 78 | `        className` |
| 79 | `      )}` |
| 80 | `      {...props}` |
| 81 | `    /&gt;` |
| 82 | `  )` |
| 83 | `}` |
| 84 | `` |
| 85 | `function DropdownMenuCheckboxItem({` |
| 86 | `  className,` |
| 87 | `  children,` |
| 88 | `  checked,` |
| 89 | `  ...props` |
| 90 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.CheckboxItem&gt;) {` |
| 91 | `  return (` |
| 92 | `    &lt;DropdownMenuPrimitive.CheckboxItem` |
| 93 | `      data-slot="dropdown-menu-checkbox-item"` |
| 94 | `      className={cn(` |
| 95 | `        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",` |
| 96 | `        className` |
| 97 | `      )}` |
| 98 | `      checked={checked}` |
| 99 | `      {...props}` |
| 100 | `    &gt;` |
| 101 | `      &lt;span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"&gt;` |
| 102 | `        &lt;DropdownMenuPrimitive.ItemIndicator&gt;` |
| 103 | `          &lt;CheckIcon className="size-4" /&gt;` |
| 104 | `        &lt;/DropdownMenuPrimitive.ItemIndicator&gt;` |
| 105 | `      &lt;/span&gt;` |
| 106 | `      {children}` |
| 107 | `    &lt;/DropdownMenuPrimitive.CheckboxItem&gt;` |
| 108 | `  )` |
| 109 | `}` |
| 110 | `` |
| 111 | `function DropdownMenuRadioGroup({` |
| 112 | `  ...props` |
| 113 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.RadioGroup&gt;) {` |
| 114 | `  return (` |
| 115 | `    &lt;DropdownMenuPrimitive.RadioGroup` |
| 116 | `      data-slot="dropdown-menu-radio-group"` |
| 117 | `      {...props}` |
| 118 | `    /&gt;` |
| 119 | `  )` |
| 120 | `}` |
| 121 | `` |
| 122 | `function DropdownMenuRadioItem({` |
| 123 | `  className,` |
| 124 | `  children,` |
| 125 | `  ...props` |
| 126 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.RadioItem&gt;) {` |
| 127 | `  return (` |
| 128 | `    &lt;DropdownMenuPrimitive.RadioItem` |
| 129 | `      data-slot="dropdown-menu-radio-item"` |
| 130 | `      className={cn(` |
| 131 | `        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",` |
| 132 | `        className` |
| 133 | `      )}` |
| 134 | `      {...props}` |
| 135 | `    &gt;` |
| 136 | `      &lt;span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"&gt;` |
| 137 | `        &lt;DropdownMenuPrimitive.ItemIndicator&gt;` |
| 138 | `          &lt;CircleIcon className="size-2 fill-current" /&gt;` |
| 139 | `        &lt;/DropdownMenuPrimitive.ItemIndicator&gt;` |
| 140 | `      &lt;/span&gt;` |
| 141 | `      {children}` |
| 142 | `    &lt;/DropdownMenuPrimitive.RadioItem&gt;` |
| 143 | `  )` |
| 144 | `}` |
| 145 | `` |
| 146 | `function DropdownMenuLabel({` |
| 147 | `  className,` |
| 148 | `  inset,` |
| 149 | `  ...props` |
| 150 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Label&gt; & {` |
| 151 | `  inset?: boolean` |
| 152 | `}) {` |
| 153 | `  return (` |
| 154 | `    &lt;DropdownMenuPrimitive.Label` |
| 155 | `      data-slot="dropdown-menu-label"` |
| 156 | `      data-inset={inset}` |
| 157 | `      className={cn(` |
| 158 | `        "px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",` |
| 159 | `        className` |
| 160 | `      )}` |
| 161 | `      {...props}` |
| 162 | `    /&gt;` |
| 163 | `  )` |
| 164 | `}` |
| 165 | `` |
| 166 | `function DropdownMenuSeparator({` |
| 167 | `  className,` |
| 168 | `  ...props` |
| 169 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Separator&gt;) {` |
| 170 | `  return (` |
| 171 | `    &lt;DropdownMenuPrimitive.Separator` |
| 172 | `      data-slot="dropdown-menu-separator"` |
| 173 | `      className={cn("bg-border -mx-1 my-1 h-px", className)}` |
| 174 | `      {...props}` |
| 175 | `    /&gt;` |
| 176 | `  )` |
| 177 | `}` |
| 178 | `` |
| 179 | `function DropdownMenuShortcut({` |
| 180 | `  className,` |
| 181 | `  ...props` |
| 182 | `}: React.ComponentProps&lt;"span"&gt;) {` |
| 183 | `  return (` |
| 184 | `    &lt;span` |
| 185 | `      data-slot="dropdown-menu-shortcut"` |
| 186 | `      className={cn(` |
| 187 | `        "text-muted-foreground ml-auto text-xs tracking-widest",` |
| 188 | `        className` |
| 189 | `      )}` |
| 190 | `      {...props}` |
| 191 | `    /&gt;` |
| 192 | `  )` |
| 193 | `}` |
| 194 | `` |
| 195 | `function DropdownMenuSub({` |
| 196 | `  ...props` |
| 197 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.Sub&gt;) {` |
| 198 | `  return &lt;DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} /&gt;` |
| 199 | `}` |
| 200 | `` |
| 201 | `function DropdownMenuSubTrigger({` |
| 202 | `  className,` |
| 203 | `  inset,` |
| 204 | `  children,` |
| 205 | `  ...props` |
| 206 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.SubTrigger&gt; & {` |
| 207 | `  inset?: boolean` |
| 208 | `}) {` |
| 209 | `  return (` |
| 210 | `    &lt;DropdownMenuPrimitive.SubTrigger` |
| 211 | `      data-slot="dropdown-menu-sub-trigger"` |
| 212 | `      data-inset={inset}` |
| 213 | `      className={cn(` |
| 214 | `        "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",` |
| 215 | `        className` |
| 216 | `      )}` |
| 217 | `      {...props}` |
| 218 | `    &gt;` |
| 219 | `      {children}` |
| 220 | `      &lt;ChevronRightIcon className="ml-auto size-4" /&gt;` |
| 221 | `    &lt;/DropdownMenuPrimitive.SubTrigger&gt;` |
| 222 | `  )` |
| 223 | `}` |
| 224 | `` |
| 225 | `function DropdownMenuSubContent({` |
| 226 | `  className,` |
| 227 | `  ...props` |
| 228 | `}: React.ComponentProps&lt;typeof DropdownMenuPrimitive.SubContent&gt;) {` |
| 229 | `  return (` |
| 230 | `    &lt;DropdownMenuPrimitive.SubContent` |
| 231 | `      data-slot="dropdown-menu-sub-content"` |
| 232 | `      className={cn(` |
| 233 | `        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-` |
| 234 | `        className` |
| 235 | `      )}` |
| 236 | `      {...props}` |
| 237 | `    /&gt;` |
| 238 | `  )` |
| 239 | `}` |
| 240 | `` |
| 241 | `export {` |
| 242 | `  DropdownMenu,` |
| 243 | `  DropdownMenuPortal,` |
| 244 | `  DropdownMenuTrigger,` |
| 245 | `  DropdownMenuContent,` |
| 246 | `  DropdownMenuGroup,` |
| 247 | `  DropdownMenuLabel,` |
| 248 | `  DropdownMenuItem,` |
| 249 | `  DropdownMenuCheckboxItem,` |
| 250 | `  DropdownMenuRadioGroup,` |
| 251 | `  DropdownMenuRadioItem,` |
| 252 | `  DropdownMenuSeparator,` |
| 253 | `  DropdownMenuShortcut,` |
| 254 | `  DropdownMenuSub,` |
| 255 | `  DropdownMenuSubTrigger,` |
| 256 | `  DropdownMenuSubContent,` |
| 257 | `}` |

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
