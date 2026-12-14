# File: `frontend/hooks/use-interview-report.ts`

## 1. File Path

- Repository path: `frontend/hooks/use-interview-report.ts`
- Source file line count: 42

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Function/export | `useInterviewReport` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';` |
| 4 | `import {` |
| 5 | `  interviewsApi,` |
| 6 | `  InterviewReportEnvelope,` |
| 7 | `} from '@/lib/api/interviews';` |
| 8 | `` |
| 9 | `const REPORT_POLL_INTERVAL_MS = 3000;` |
| 10 | `` |
| 11 | `export function useInterviewReport(interviewId: number, enabled = true) {` |
| 12 | `  const queryClient = useQueryClient();` |
| 13 | `  const queryKey = ['interview-report', interviewId] as const;` |
| 14 | `` |
| 15 | `  const reportQuery = useQuery&lt;InterviewReportEnvelope&gt;({` |
| 16 | `    queryKey,` |
| 17 | `    queryFn: () =&gt; interviewsApi.getReport(interviewId),` |
| 18 | `    enabled: enabled && Number.isFinite(interviewId),` |
| 19 | `    staleTime: 5_000,` |
| 20 | `    refetchOnWindowFocus: false,` |
| 21 | `    refetchInterval: (query) =&gt;` |
| 22 | `      query.state.data?.status === 'generating'` |
| 23 | `        ? REPORT_POLL_INTERVAL_MS` |
| 24 | `        : false,` |
| 25 | `  });` |
| 26 | `` |
| 27 | `  const generateMutation = useMutation&lt;InterviewReportEnvelope, Error, boolean&gt;({` |
| 28 | `    mutationFn: (force: boolean) =&gt;` |
| 29 | `      interviewsApi.generateReport(interviewId, force),` |
| 30 | `    onSuccess: (data) =&gt; {` |
| 31 | `      queryClient.setQueryData(queryKey, data);` |
| 32 | `    },` |
| 33 | `  });` |
| 34 | `` |
| 35 | `  return {` |
| 36 | `    ...reportQuery,` |
| 37 | `    generate: generateMutation.mutate,` |
| 38 | `    generateAsync: generateMutation.mutateAsync,` |
| 39 | `    isStartingGeneration: generateMutation.isPending,` |
| 40 | `    generateError: generateMutation.error,` |
| 41 | `  };` |
| 42 | `}` |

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
