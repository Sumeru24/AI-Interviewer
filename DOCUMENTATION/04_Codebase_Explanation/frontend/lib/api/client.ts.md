# File: `frontend/lib/api/client.ts`

## 1. File Path

- Repository path: `frontend/lib/api/client.ts`
- Source file line count: 257

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| - | No imports detected or plain configuration/source file |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 27 | Function/export | `getLegacyToken` |
| 32 | Function/export | `clearLegacyToken` |
| 38 | Function/export | `buildUrl` |
| 43 | Function/export | `buildHeaders` |
| 52 | Function/export | `parseError` |
| 80 | Function/export | `refreshSession` |
| 106 | Function/export | `request` |
| 173 | Function/export | `apiClient` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `/**` |
| 2 | ` * HTTP client used by the frontend API modules.` |
| 3 | ` *` |
| 4 | ` * Authentication uses HttpOnly cookies. Legacy Bearer tokens stored by older` |
| 5 | ` * versions of the app are still attached when present so existing sessions keep` |
| 6 | ` * working until they expire.` |
| 7 | ` */` |
| 8 | `` |
| 9 | `const API_BASE_URL = (` |
| 10 | `  process.env.NEXT_PUBLIC_API_URL \|\| 'http://localhost:8003'` |
| 11 | `).replace(/\/+$/, '');` |
| 12 | `` |
| 13 | `const TOKEN_KEY = 'auth_token';` |
| 14 | `const SESSION_EXPIRED_EVENT = 'interviewai:session-expired';` |
| 15 | `` |
| 16 | `const NO_REFRESH_PATHS = new Set([` |
| 17 | `  '/api/v1/auth/login',` |
| 18 | `  '/api/v1/auth/register',` |
| 19 | `  '/api/v1/auth/refresh',` |
| 20 | `  '/api/v1/auth/logout',` |
| 21 | `  '/api/v1/auth/google/login',` |
| 22 | `  '/api/v1/auth/google/callback',` |
| 23 | `]);` |
| 24 | `` |
| 25 | `let refreshPromise: Promise&lt;boolean&gt; \| null = null;` |
| 26 | `` |
| 27 | `function getLegacyToken(): string \| null {` |
| 28 | `  if (typeof window === 'undefined') return null;` |
| 29 | `  return window.localStorage.getItem(TOKEN_KEY);` |
| 30 | `}` |
| 31 | `` |
| 32 | `function clearLegacyToken(): void {` |
| 33 | `  if (typeof window !== 'undefined') {` |
| 34 | `    window.localStorage.removeItem(TOKEN_KEY);` |
| 35 | `  }` |
| 36 | `}` |
| 37 | `` |
| 38 | `function buildUrl(path: string): string {` |
| 39 | `  if (/^https?:\/\//i.test(path)) return path;` |
| 40 | `  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;` |
| 41 | `}` |
| 42 | `` |
| 43 | `function buildHeaders(extra?: HeadersInit): Headers {` |
| 44 | `  const headers = new Headers(extra);` |
| 45 | `  const token = getLegacyToken();` |
| 46 | `  if (token) {` |
| 47 | `    headers.set('Authorization', `Bearer ${token}`);` |
| 48 | `  }` |
| 49 | `  return headers;` |
| 50 | `}` |
| 51 | `` |
| 52 | `async function parseError(response: Response): Promise&lt;Error&gt; {` |
| 53 | `  let message = response.statusText \|\| `Request failed with status ${response.status}`;` |
| 54 | `` |
| 55 | `  try {` |
| 56 | `    const data = await response.json();` |
| 57 | `    const detail = data?.detail ?? data?.message;` |
| 58 | `` |
| 59 | `    if (typeof detail === 'string') {` |
| 60 | `      message = detail;` |
| 61 | `    } else if (Array.isArray(detail)) {` |
| 62 | `      message = detail` |
| 63 | `        .map((item: unknown) =&gt; {` |
| 64 | `          const entry = item as { loc?: unknown; msg?: unknown };` |
| 65 | `          const location = Array.isArray(entry.loc) ? entry.loc.join('.') : '';` |
| 66 | `          const text =` |
| 67 | `            typeof entry.msg === 'string' ? entry.msg : 'Invalid value';` |
| 68 | `          return location ? `${location}: ${text}` : text;` |
| 69 | `        })` |
| 70 | `        .filter(Boolean)` |
| 71 | `        .join('; ');` |
| 72 | `    }` |
| 73 | `  } catch {` |
| 74 | `    // Response body was not JSON - keep the status text.` |
| 75 | `  }` |
| 76 | `` |
| 77 | `  return new Error(message);` |
| 78 | `}` |
| 79 | `` |
| 80 | `async function refreshSession(): Promise&lt;boolean&gt; {` |
| 81 | `  if (!refreshPromise) {` |
| 82 | `    refreshPromise = (async () =&gt; {` |
| 83 | `      try {` |
| 84 | `        const response = await fetch(buildUrl('/api/v1/auth/refresh'), {` |
| 85 | `          method: 'POST',` |
| 86 | `          credentials: 'include',` |
| 87 | `          cache: 'no-store',` |
| 88 | `        });` |
| 89 | `        return response.ok;` |
| 90 | `      } catch {` |
| 91 | `        return false;` |
| 92 | `      }` |
| 93 | `    })().finally(() =&gt; {` |
| 94 | `      refreshPromise = null;` |
| 95 | `    });` |
| 96 | `  }` |
| 97 | `` |
| 98 | `  return refreshPromise;` |
| 99 | `}` |
| 100 | `` |
| 101 | `interface RequestOptions {` |
| 102 | `  retryAuth?: boolean;` |
| 103 | `  suppressSessionExpired?: boolean;` |
| 104 | `}` |
| 105 | `` |
| 106 | `async function request&lt;T&gt;(` |
| 107 | `  method: string,` |
| 108 | `  path: string,` |
| 109 | `  body?: unknown,` |
| 110 | `  extraHeaders?: HeadersInit,` |
| 111 | `  options?: RequestOptions` |
| 112 | `): Promise&lt;T&gt; {` |
| 113 | `  const headers = buildHeaders(extraHeaders);` |
| 114 | `` |
| 115 | `  let payload: BodyInit \| undefined;` |
| 116 | `  if (body instanceof FormData) {` |
| 117 | `    payload = body;` |
| 118 | `  } else if (body !== undefined) {` |
| 119 | `    headers.set('Content-Type', 'application/json');` |
| 120 | `    payload = JSON.stringify(body);` |
| 121 | `  }` |
| 122 | `` |
| 123 | `  const performFetch = () =&gt;` |
| 124 | `    fetch(buildUrl(path), {` |
| 125 | `      method,` |
| 126 | `      headers,` |
| 127 | `      body: payload,` |
| 128 | `      credentials: 'include',` |
| 129 | `      cache: 'no-store',` |
| 130 | `    });` |
| 131 | `` |
| 132 | `  let response = await performFetch();` |
| 133 | `` |
| 134 | `  const mayRefresh =` |
| 135 | `    options?.retryAuth !== false && !NO_REFRESH_PATHS.has(path);` |
| 136 | `` |
| 137 | `  if (response.status === 401 && mayRefresh) {` |
| 138 | `    const refreshed = await refreshSession();` |
| 139 | `    if (refreshed) {` |
| 140 | `      response = await performFetch();` |
| 141 | `    }` |
| 142 | `  }` |
| 143 | `` |
| 144 | `  if (!response.ok) {` |
| 145 | `    if (response.status === 401) {` |
| 146 | `      clearLegacyToken();` |
| 147 | `      if (` |
| 148 | `        typeof window !== 'undefined' &&` |
| 149 | `        !options?.suppressSessionExpired &&` |
| 150 | `        path !== '/api/v1/auth/me' &&` |
| 151 | `        !NO_REFRESH_PATHS.has(path)` |
| 152 | `      ) {` |
| 153 | `        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));` |
| 154 | `      }` |
| 155 | `    }` |
| 156 | `    throw await parseError(response);` |
| 157 | `  }` |
| 158 | `` |
| 159 | `  if (response.status === 204) {` |
| 160 | `    return undefined as T;` |
| 161 | `  }` |
| 162 | `` |
| 163 | `  const text = await response.text();` |
| 164 | `  if (!text) return undefined as T;` |
| 165 | `` |
| 166 | `  try {` |
| 167 | `    return JSON.parse(text) as T;` |
| 168 | `  } catch {` |
| 169 | `    return text as unknown as T;` |
| 170 | `  }` |
| 171 | `}` |
| 172 | `` |
| 173 | `export const apiClient = {` |
| 174 | `  get&lt;T&gt;(path: string, options?: RequestOptions): Promise&lt;T&gt; {` |
| 175 | `    return request&lt;T&gt;('GET', path, undefined, undefined, options);` |
| 176 | `  },` |
| 177 | `` |
| 178 | `  post&lt;T&gt;(path: string, body?: unknown, options?: RequestOptions): Promise&lt;T&gt; {` |
| 179 | `    return request&lt;T&gt;('POST', path, body, undefined, options);` |
| 180 | `  },` |
| 181 | `` |
| 182 | `  put&lt;T&gt;(path: string, body?: unknown, options?: RequestOptions): Promise&lt;T&gt; {` |
| 183 | `    return request&lt;T&gt;('PUT', path, body, undefined, options);` |
| 184 | `  },` |
| 185 | `` |
| 186 | `  patch&lt;T&gt;(path: string, body?: unknown, options?: RequestOptions): Promise&lt;T&gt; {` |
| 187 | `    return request&lt;T&gt;('PATCH', path, body, undefined, options);` |
| 188 | `  },` |
| 189 | `` |
| 190 | `  delete&lt;T = void&gt;(path: string, options?: RequestOptions): Promise&lt;T&gt; {` |
| 191 | `    return request&lt;T&gt;('DELETE', path, undefined, undefined, options);` |
| 192 | `  },` |
| 193 | `` |
| 194 | `  /**` |
| 195 | `   * Upload a single file using multipart/form-data.` |
| 196 | `   * Uses XMLHttpRequest so upload progress can be reported.` |
| 197 | `   */` |
| 198 | `  uploadFile&lt;T&gt;(` |
| 199 | `    path: string,` |
| 200 | `    file: File,` |
| 201 | `    onProgress?: (progress: number) =&gt; void` |
| 202 | `  ): Promise&lt;T&gt; {` |
| 203 | `    return new Promise&lt;T&gt;((resolve, reject) =&gt; {` |
| 204 | `      const xhr = new XMLHttpRequest();` |
| 205 | `      xhr.open('POST', buildUrl(path));` |
| 206 | `      xhr.withCredentials = true;` |
| 207 | `` |
| 208 | `      const token = getLegacyToken();` |
| 209 | `      if (token) {` |
| 210 | `        xhr.setRequestHeader('Authorization', `Bearer ${token}`);` |
| 211 | `      }` |
| 212 | `` |
| 213 | `      xhr.upload.onprogress = (event) =&gt; {` |
| 214 | `        if (event.lengthComputable && onProgress) {` |
| 215 | `          onProgress(Math.round((event.loaded / event.total) * 100));` |
| 216 | `        }` |
| 217 | `      };` |
| 218 | `` |
| 219 | `      xhr.onload = () =&gt; {` |
| 220 | `        if (xhr.status &gt;= 200 && xhr.status &lt; 300) {` |
| 221 | `          if (!xhr.responseText) {` |
| 222 | `            resolve(undefined as T);` |
| 223 | `            return;` |
| 224 | `          }` |
| 225 | `          try {` |
| 226 | `            resolve(JSON.parse(xhr.responseText) as T);` |
| 227 | `          } catch {` |
| 228 | `            resolve(xhr.responseText as unknown as T);` |
| 229 | `          }` |
| 230 | `          return;` |
| 231 | `        }` |
| 232 | `` |
| 233 | `        if (xhr.status === 401 && typeof window !== 'undefined') {` |
| 234 | `          clearLegacyToken();` |
| 235 | `          window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));` |
| 236 | `        }` |
| 237 | `` |
| 238 | `        let message = xhr.statusText \|\| `Upload failed with status ${xhr.status}`;` |
| 239 | `        try {` |
| 240 | `          const data = JSON.parse(xhr.responseText);` |
| 241 | `          if (typeof data?.detail === 'string') message = data.detail;` |
| 242 | `        } catch {` |
| 243 | `          // Keep the status text.` |
| 244 | `        }` |
| 245 | `        reject(new Error(message));` |
| 246 | `      };` |
| 247 | `` |
| 248 | `      xhr.onerror = () =&gt; reject(new Error('Network error while uploading file'));` |
| 249 | `` |
| 250 | `      const formData = new FormData();` |
| 251 | `      formData.append('file', file);` |
| 252 | `      xhr.send(formData);` |
| 253 | `    });` |
| 254 | `  },` |
| 255 | `};` |
| 256 | `` |
| 257 | `export { API_BASE_URL, TOKEN_KEY, SESSION_EXPIRED_EVENT };` |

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
