# File: `frontend/components/interview/avatar-with-waves.tsx`

## 1. File Path

- Repository path: `frontend/components/interview/avatar-with-waves.tsx`
- Source file line count: 51

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { Card, CardContent } from '@/components/ui/card';` |
| 2 | `import { AudioVisualizer } from './audio-visualizer';` |
| 3 | `import { Room } from 'livekit-client';` |
| 4 | `import Image from 'next/image';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 13 | Function/export | `AvatarWithWaves` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { Card, CardContent } from '@/components/ui/card';` |
| 4 | `import { AudioVisualizer } from './audio-visualizer';` |
| 5 | `import { Room } from 'livekit-client';` |
| 6 | `import Image from 'next/image';` |
| 7 | `` |
| 8 | `interface AvatarWithWavesProps {` |
| 9 | `  room: Room \| null;` |
| 10 | `  avatarSrc?: string;` |
| 11 | `}` |
| 12 | `` |
| 13 | `export function AvatarWithWaves({ room, avatarSrc = '/image.png' }: AvatarWithWavesProps) {` |
| 14 | `  const isConnected = room?.state === 'connected';` |
| 15 | `` |
| 16 | `  return (` |
| 17 | `    &lt;Card className="h-full w-full overflow-hidden border-slate-200 shadow-sm"&gt;` |
| 18 | `      &lt;CardContent className="relative flex h-full flex-col overflow-hidden bg-slate-950 p-0"&gt;` |
| 19 | `        &lt;div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#172219]"&gt;` |
| 20 | `          &lt;Image` |
| 21 | `            src={avatarSrc}` |
| 22 | `            alt="AI interviewer"` |
| 23 | `            fill` |
| 24 | `            sizes="(max-width: 768px) 50vw, 25vw"` |
| 25 | `            className="relative z-10 object-cover"` |
| 26 | `          /&gt;` |
| 27 | `          {isConnected && (` |
| 28 | `            &lt;div className="absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-t from-black/50 via-black/10 to-black/20"&gt;` |
| 29 | `              &lt;div className="w-full px-2"&gt;` |
| 30 | `                &lt;AudioVisualizer room={room} /&gt;` |
| 31 | `              &lt;/div&gt;` |
| 32 | `            &lt;/div&gt;` |
| 33 | `          )}` |
| 34 | `          &lt;div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-white"&gt;` |
| 35 | `            &lt;div&gt;` |
| 36 | `              &lt;p className="text-xs font-semibold"&gt;AI interviewer&lt;/p&gt;` |
| 37 | `              &lt;p className="mt-0.5 text-[10px] text-white/70"&gt;Voice interview&lt;/p&gt;` |
| 38 | `            &lt;/div&gt;` |
| 39 | `            {room && (` |
| 40 | `              &lt;span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-2 py-1 text-[10px] text-white/90"&gt;` |
| 41 | `                &lt;span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} /&gt;` |
| 42 | `                {isConnected ? 'Connected' : 'Waiting'}` |
| 43 | `              &lt;/span&gt;` |
| 44 | `            )}` |
| 45 | `          &lt;/div&gt;` |
| 46 | `        &lt;/div&gt;` |
| 47 | `      &lt;/CardContent&gt;` |
| 48 | `    &lt;/Card&gt;` |
| 49 | `  );` |
| 50 | `}` |
| 51 | `` |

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
