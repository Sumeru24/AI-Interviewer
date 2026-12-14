# File: `frontend/lib/store/auth-store.ts`

## 1. File Path

- Repository path: `frontend/lib/store/auth-store.ts`
- Source file line count: 205

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { create } from 'zustand';` |
| 2 | `import { authApi, type AuthUser } from '@/lib/api/auth';` |
| 3 | `import { TOKEN_KEY } from '@/lib/api/client';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 34 | Function/export | `errorMessage` |
| 38 | Function/export | `removeLegacyToken` |
| 47 | Function/export | `useAuthStore` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `/**` |
| 2 | ` * Authentication state shared across the app.` |
| 3 | ` *` |
| 4 | ` * The browser session is stored in HttpOnly cookies. JavaScript never reads or` |
| 5 | ` * writes access/refresh tokens for new sessions. A legacy localStorage token is` |
| 6 | ` * removed after a successful cookie login.` |
| 7 | ` */` |
| 8 | `` |
| 9 | `import { create } from 'zustand';` |
| 10 | `import { authApi, type AuthUser } from '@/lib/api/auth';` |
| 11 | `import { TOKEN_KEY } from '@/lib/api/client';` |
| 12 | `` |
| 13 | `interface AuthState {` |
| 14 | `  user: AuthUser \| null;` |
| 15 | `  isAuthenticated: boolean;` |
| 16 | `  isLoading: boolean;` |
| 17 | `  isInitialized: boolean;` |
| 18 | `  error: string \| null;` |
| 19 | `` |
| 20 | `  initialize: (force?: boolean) =&gt; Promise&lt;void&gt;;` |
| 21 | `  refreshUser: () =&gt; Promise&lt;AuthUser \| null&gt;;` |
| 22 | `  fetchUser: () =&gt; Promise&lt;void&gt;;` |
| 23 | `  login: (email: string, password: string) =&gt; Promise&lt;void&gt;;` |
| 24 | `  register: (` |
| 25 | `    email: string,` |
| 26 | `    password: string,` |
| 27 | `    fullName?: string` |
| 28 | `  ) =&gt; Promise&lt;void&gt;;` |
| 29 | `  logout: () =&gt; Promise&lt;void&gt;;` |
| 30 | `  clearSession: () =&gt; void;` |
| 31 | `  clearError: () =&gt; void;` |
| 32 | `}` |
| 33 | `` |
| 34 | `function errorMessage(error: unknown, fallback: string): string {` |
| 35 | `  return error instanceof Error && error.message ? error.message : fallback;` |
| 36 | `}` |
| 37 | `` |
| 38 | `function removeLegacyToken(): void {` |
| 39 | `  if (typeof window !== 'undefined') {` |
| 40 | `    window.localStorage.removeItem(TOKEN_KEY);` |
| 41 | `  }` |
| 42 | `}` |
| 43 | `` |
| 44 | `// Avoid duplicate bootstraps when Providers and ProtectedRoute both initialize.` |
| 45 | `let inFlightInitialize: Promise&lt;void&gt; \| null = null;` |
| 46 | `` |
| 47 | `export const useAuthStore = create&lt;AuthState&gt;((set, get) =&gt; ({` |
| 48 | `  user: null,` |
| 49 | `  isAuthenticated: false,` |
| 50 | `  isLoading: true,` |
| 51 | `  isInitialized: false,` |
| 52 | `  error: null,` |
| 53 | `` |
| 54 | `  initialize: async (force = false) =&gt; {` |
| 55 | `    if (get().isInitialized && !force) return;` |
| 56 | `    if (inFlightInitialize) return inFlightInitialize;` |
| 57 | `` |
| 58 | `    const run = (async () =&gt; {` |
| 59 | `      set({ isLoading: true });` |
| 60 | `` |
| 61 | `      try {` |
| 62 | `        const user = await authApi.me();` |
| 63 | `        set({` |
| 64 | `          user,` |
| 65 | `          isAuthenticated: true,` |
| 66 | `          isLoading: false,` |
| 67 | `          isInitialized: true,` |
| 68 | `          error: null,` |
| 69 | `        });` |
| 70 | `      } catch {` |
| 71 | `        set({` |
| 72 | `          user: null,` |
| 73 | `          isAuthenticated: false,` |
| 74 | `          isLoading: false,` |
| 75 | `          isInitialized: true,` |
| 76 | `          error: null,` |
| 77 | `        });` |
| 78 | `      }` |
| 79 | `    })();` |
| 80 | `` |
| 81 | `    inFlightInitialize = run;` |
| 82 | `    try {` |
| 83 | `      await run;` |
| 84 | `    } finally {` |
| 85 | `      inFlightInitialize = null;` |
| 86 | `    }` |
| 87 | `  },` |
| 88 | `` |
| 89 | `  refreshUser: async () =&gt; {` |
| 90 | `    set({ isLoading: true, error: null });` |
| 91 | `` |
| 92 | `    try {` |
| 93 | `      const user = await authApi.me();` |
| 94 | `      set({` |
| 95 | `        user,` |
| 96 | `        isAuthenticated: true,` |
| 97 | `        isLoading: false,` |
| 98 | `        isInitialized: true,` |
| 99 | `        error: null,` |
| 100 | `      });` |
| 101 | `      return user;` |
| 102 | `    } catch {` |
| 103 | `      set({` |
| 104 | `        user: null,` |
| 105 | `        isAuthenticated: false,` |
| 106 | `        isLoading: false,` |
| 107 | `        isInitialized: true,` |
| 108 | `        error: null,` |
| 109 | `      });` |
| 110 | `      return null;` |
| 111 | `    }` |
| 112 | `  },` |
| 113 | `` |
| 114 | `  fetchUser: async () =&gt; {` |
| 115 | `    await get().refreshUser();` |
| 116 | `  },` |
| 117 | `` |
| 118 | `  login: async (email, password) =&gt; {` |
| 119 | `    set({ isLoading: true, error: null });` |
| 120 | `` |
| 121 | `    try {` |
| 122 | `      const data = await authApi.login(email, password);` |
| 123 | `      const user = data.user ?? (await authApi.me());` |
| 124 | `` |
| 125 | `      removeLegacyToken();` |
| 126 | `      set({` |
| 127 | `        user,` |
| 128 | `        isAuthenticated: true,` |
| 129 | `        isLoading: false,` |
| 130 | `        isInitialized: true,` |
| 131 | `        error: null,` |
| 132 | `      });` |
| 133 | `    } catch (error) {` |
| 134 | `      const message = errorMessage(error, 'Login failed');` |
| 135 | `      set({` |
| 136 | `        user: null,` |
| 137 | `        isAuthenticated: false,` |
| 138 | `        isLoading: false,` |
| 139 | `        isInitialized: true,` |
| 140 | `        error: message,` |
| 141 | `      });` |
| 142 | `      throw new Error(message);` |
| 143 | `    }` |
| 144 | `  },` |
| 145 | `` |
| 146 | `  register: async (email, password, fullName) =&gt; {` |
| 147 | `    set({ isLoading: true, error: null });` |
| 148 | `` |
| 149 | `    try {` |
| 150 | `      let user = await authApi.register(email, password, fullName);` |
| 151 | `      if (!user) {` |
| 152 | `        user = await authApi.me();` |
| 153 | `      }` |
| 154 | `` |
| 155 | `      removeLegacyToken();` |
| 156 | `      set({` |
| 157 | `        user,` |
| 158 | `        isAuthenticated: true,` |
| 159 | `        isLoading: false,` |
| 160 | `        isInitialized: true,` |
| 161 | `        error: null,` |
| 162 | `      });` |
| 163 | `    } catch (error) {` |
| 164 | `      const message = errorMessage(error, 'Registration failed');` |
| 165 | `      set({` |
| 166 | `        user: null,` |
| 167 | `        isAuthenticated: false,` |
| 168 | `        isLoading: false,` |
| 169 | `        isInitialized: true,` |
| 170 | `        error: message,` |
| 171 | `      });` |
| 172 | `      throw new Error(message);` |
| 173 | `    }` |
| 174 | `  },` |
| 175 | `` |
| 176 | `  logout: async () =&gt; {` |
| 177 | `    try {` |
| 178 | `      await authApi.logout();` |
| 179 | `    } catch {` |
| 180 | `      // Cookie clearing is best-effort if the API is temporarily unreachable.` |
| 181 | `    } finally {` |
| 182 | `      removeLegacyToken();` |
| 183 | `      set({` |
| 184 | `        user: null,` |
| 185 | `        isAuthenticated: false,` |
| 186 | `        isLoading: false,` |
| 187 | `        isInitialized: true,` |
| 188 | `        error: null,` |
| 189 | `      });` |
| 190 | `    }` |
| 191 | `  },` |
| 192 | `` |
| 193 | `  clearSession: () =&gt; {` |
| 194 | `    removeLegacyToken();` |
| 195 | `    set({` |
| 196 | `      user: null,` |
| 197 | `      isAuthenticated: false,` |
| 198 | `      isLoading: false,` |
| 199 | `      isInitialized: true,` |
| 200 | `      error: null,` |
| 201 | `    });` |
| 202 | `  },` |
| 203 | `` |
| 204 | `  clearError: () =&gt; set({ error: null }),` |
| 205 | `}));` |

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
