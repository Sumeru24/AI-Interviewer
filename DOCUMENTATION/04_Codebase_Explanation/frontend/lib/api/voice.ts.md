# File: `frontend/lib/api/voice.ts`

## 1. File Path

- Repository path: `frontend/lib/api/voice.ts`
- Source file line count: 55

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { apiClient } from './client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 33 | Function/export | `voiceApi` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `/**` |
| 2 | ` * Voice / LiveKit API endpoints.` |
| 3 | ` */` |
| 4 | `` |
| 5 | `import { apiClient } from './client';` |
| 6 | `` |
| 7 | `export interface VoiceTokenRequest {` |
| 8 | `  room_name: string;` |
| 9 | `  participant_name: string;` |
| 10 | `  participant_identity?: string;` |
| 11 | `  can_publish?: boolean;` |
| 12 | `  can_subscribe?: boolean;` |
| 13 | `}` |
| 14 | `` |
| 15 | `export interface VoiceTokenResponse {` |
| 16 | `  token: string;` |
| 17 | `  room_name: string;` |
| 18 | `  url: string;` |
| 19 | `}` |
| 20 | `` |
| 21 | `export interface TranscriptionResponse {` |
| 22 | `  text: string;` |
| 23 | `  language: string \| null;` |
| 24 | `}` |
| 25 | `` |
| 26 | `export interface TTSResponse {` |
| 27 | `  audio_base64: string;` |
| 28 | `  text: string;` |
| 29 | `  voice: string;` |
| 30 | `  model: string;` |
| 31 | `}` |
| 32 | `` |
| 33 | `export const voiceApi = {` |
| 34 | `  getToken: async (data: VoiceTokenRequest): Promise&lt;VoiceTokenResponse&gt; =&gt; {` |
| 35 | `    return apiClient.post&lt;VoiceTokenResponse&gt;('/api/v1/voice/token', data);` |
| 36 | `  },` |
| 37 | `` |
| 38 | `  transcribe: async (` |
| 39 | `    interviewId: number,` |
| 40 | `    file: File` |
| 41 | `  ): Promise&lt;TranscriptionResponse&gt; =&gt; {` |
| 42 | `    return apiClient.uploadFile&lt;TranscriptionResponse&gt;(` |
| 43 | `      `/api/v1/voice/transcribe?interview_id=${interviewId}`,` |
| 44 | `      file` |
| 45 | `    );` |
| 46 | `  },` |
| 47 | `` |
| 48 | `  textToSpeech: async (data: {` |
| 49 | `    text: string;` |
| 50 | `    voice?: string;` |
| 51 | `    model?: string;` |
| 52 | `  }): Promise&lt;TTSResponse&gt; =&gt; {` |
| 53 | `    return apiClient.post&lt;TTSResponse&gt;('/api/v1/voice/tts', data);` |
| 54 | `  },` |
| 55 | `};` |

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
