# File: `src/core/middleware.py`

## 1. File Path

- Repository path: `src/core/middleware.py`
- Source file line count: 59

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from urllib.parse import urlsplit` |
| 5 | `from fastapi import Request` |
| 6 | `from fastapi.responses import JSONResponse` |
| 7 | `from starlette.middleware.base import BaseHTTPMiddleware` |
| 9 | `from src.core.config import settings` |
| 10 | `from src.core.cookies import ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 15 | Function | `_origin_from_referer` |
| 22 | Class | `OriginCheckMiddleware` |
| 29 | Async function | `dispatch` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Security middleware for cookie-authenticated requests."""` |
| 2 | `` |
| 3 | `from urllib.parse import urlsplit` |
| 4 | `` |
| 5 | `from fastapi import Request` |
| 6 | `from fastapi.responses import JSONResponse` |
| 7 | `from starlette.middleware.base import BaseHTTPMiddleware` |
| 8 | `` |
| 9 | `from src.core.config import settings` |
| 10 | `from src.core.cookies import ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME` |
| 11 | `` |
| 12 | `SAFE_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}` |
| 13 | `` |
| 14 | `` |
| 15 | `def _origin_from_referer(referer: str) -&gt; str \| None:` |
| 16 | `    parsed = urlsplit(referer)` |
| 17 | `    if not parsed.scheme or not parsed.netloc:` |
| 18 | `        return None` |
| 19 | `    return f"{parsed.scheme}://{parsed.netloc}"` |
| 20 | `` |
| 21 | `` |
| 22 | `class OriginCheckMiddleware(BaseHTTPMiddleware):` |
| 23 | `    """Reject cross-site unsafe requests that carry auth cookies.` |
| 24 | `` |
| 25 | `    SameSite cookies are the first line of defense. This check additionally` |
| 26 | `    protects deployments that must use SameSite=None for cross-site cookies.` |
| 27 | `    """` |
| 28 | `` |
| 29 | `    async def dispatch(self, request: Request, call_next):` |
| 30 | `        if request.method in SAFE_METHODS:` |
| 31 | `            return await call_next(request)` |
| 32 | `` |
| 33 | `        has_auth_cookie = bool(` |
| 34 | `            request.cookies.get(ACCESS_COOKIE_NAME)` |
| 35 | `            or request.cookies.get(REFRESH_COOKIE_NAME)` |
| 36 | `        )` |
| 37 | `        if not has_auth_cookie:` |
| 38 | `            return await call_next(request)` |
| 39 | `` |
| 40 | `        allowed_origins = set(settings.allowed_origins)` |
| 41 | `        origin = request.headers.get("origin")` |
| 42 | `        referer = request.headers.get("referer")` |
| 43 | `` |
| 44 | `        if origin:` |
| 45 | `            request_origin = origin.rstrip("/")` |
| 46 | `        elif referer:` |
| 47 | `            request_origin = _origin_from_referer(referer)` |
| 48 | `        else:` |
| 49 | `            request_origin = None` |
| 50 | `` |
| 51 | `        if not request_origin or request_origin not in allowed_origins:` |
| 52 | `            return JSONResponse(` |
| 53 | `                status_code=403,` |
| 54 | `                content={` |
| 55 | `                    "detail": "Cross-site request rejected",` |
| 56 | `                },` |
| 57 | `            )` |
| 58 | `` |
| 59 | `        return await call_next(request)` |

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
