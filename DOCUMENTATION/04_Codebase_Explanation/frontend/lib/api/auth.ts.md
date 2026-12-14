# File: `frontend/lib/api/auth.ts`

## 1. File Path

- Repository path: `frontend/lib/api/auth.ts`
- Source file line count: 58

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { API_BASE_URL, apiClient } from './client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 25 | Function/export | `authApi` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `/**` |
| 2 | ` * Authentication API endpoints and shared types.` |
| 3 | ` */` |
| 4 | `` |
| 5 | `import { API_BASE_URL, apiClient } from './client';` |
| 6 | `` |
| 7 | `export interface AuthUser {` |
| 8 | `  id: number;` |
| 9 | `  email: string;` |
| 10 | `  full_name: string \| null;` |
| 11 | `  avatar_url: string \| null;` |
| 12 | `  auth_provider: string;` |
| 13 | `  is_active: boolean;` |
| 14 | `  is_verified: boolean;` |
| 15 | `  created_at: string;` |
| 16 | `  last_login_at: string \| null;` |
| 17 | `}` |
| 18 | `` |
| 19 | `export interface LoginResponse {` |
| 20 | `  access_token: string;` |
| 21 | `  token_type: string;` |
| 22 | `  user: AuthUser;` |
| 23 | `}` |
| 24 | `` |
| 25 | `export const authApi = {` |
| 26 | `  me(): Promise&lt;AuthUser&gt; {` |
| 27 | `    return apiClient.get&lt;AuthUser&gt;('/api/v1/auth/me');` |
| 28 | `  },` |
| 29 | `` |
| 30 | `  login(email: string, password: string): Promise&lt;LoginResponse&gt; {` |
| 31 | `    return apiClient.post&lt;LoginResponse&gt;('/api/v1/auth/login', {` |
| 32 | `      email,` |
| 33 | `      password,` |
| 34 | `    });` |
| 35 | `  },` |
| 36 | `` |
| 37 | `  register(` |
| 38 | `    email: string,` |
| 39 | `    password: string,` |
| 40 | `    fullName?: string` |
| 41 | `  ): Promise&lt;AuthUser&gt; {` |
| 42 | `    return apiClient.post&lt;AuthUser&gt;('/api/v1/auth/register', {` |
| 43 | `      email,` |
| 44 | `      password,` |
| 45 | `      full_name: fullName \|\| null,` |
| 46 | `    });` |
| 47 | `  },` |
| 48 | `` |
| 49 | `  logout(): Promise&lt;void&gt; {` |
| 50 | `    return apiClient.post&lt;void&gt;('/api/v1/auth/logout');` |
| 51 | `  },` |
| 52 | `` |
| 53 | `  googleLoginUrl(nextPath = '/dashboard'): string {` |
| 54 | `    return `${API_BASE_URL}/api/v1/auth/google/login?next=${encodeURIComponent(` |
| 55 | `      nextPath` |
| 56 | `    )}`;` |
| 57 | `  },` |
| 58 | `};` |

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
