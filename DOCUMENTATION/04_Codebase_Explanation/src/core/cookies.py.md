# File: `src/core/cookies.py`

## 1. File Path

- Repository path: `src/core/cookies.py`
- Source file line count: 105

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from fastapi import Response` |
| 5 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 16 | Function | `_cookie_domain` |
| 20 | Function | `set_auth_cookies` |
| 49 | Function | `clear_auth_cookies` |
| 73 | Function | `set_oauth_state_cookie` |
| 91 | Function | `clear_oauth_state_cookie` |
| 102 | Function | `set_no_store` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""HttpOnly cookie helpers for authentication sessions."""` |
| 2 | `` |
| 3 | `from fastapi import Response` |
| 4 | `` |
| 5 | `from src.core.config import settings` |
| 6 | `` |
| 7 | `ACCESS_COOKIE_NAME = "interviewai_access_token"` |
| 8 | `REFRESH_COOKIE_NAME = "interviewai_refresh_token"` |
| 9 | `OAUTH_STATE_COOKIE_NAME = "interviewai_oauth_state"` |
| 10 | `` |
| 11 | `ACCESS_COOKIE_PATH = "/api/v1"` |
| 12 | `REFRESH_COOKIE_PATH = "/api/v1/auth"` |
| 13 | `OAUTH_STATE_COOKIE_PATH = "/api/v1/auth/google"` |
| 14 | `` |
| 15 | `` |
| 16 | `def _cookie_domain() -&gt; str \| None:` |
| 17 | `    return settings.COOKIE_DOMAIN or None` |
| 18 | `` |
| 19 | `` |
| 20 | `def set_auth_cookies(` |
| 21 | `    response: Response, access_token: str, refresh_token: str` |
| 22 | `) -&gt; None:` |
| 23 | `    """Set the access and refresh cookies on a response."""` |
| 24 | `    secure = settings.cookie_secure` |
| 25 | `    samesite = settings.COOKIE_SAMESITE` |
| 26 | `` |
| 27 | `    response.set_cookie(` |
| 28 | `        key=ACCESS_COOKIE_NAME,` |
| 29 | `        value=access_token,` |
| 30 | `        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,` |
| 31 | `        path=ACCESS_COOKIE_PATH,` |
| 32 | `        domain=_cookie_domain(),` |
| 33 | `        secure=secure,` |
| 34 | `        httponly=True,` |
| 35 | `        samesite=samesite,` |
| 36 | `    )` |
| 37 | `    response.set_cookie(` |
| 38 | `        key=REFRESH_COOKIE_NAME,` |
| 39 | `        value=refresh_token,` |
| 40 | `        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,` |
| 41 | `        path=REFRESH_COOKIE_PATH,` |
| 42 | `        domain=_cookie_domain(),` |
| 43 | `        secure=secure,` |
| 44 | `        httponly=True,` |
| 45 | `        samesite=samesite,` |
| 46 | `    )` |
| 47 | `` |
| 48 | `` |
| 49 | `def clear_auth_cookies(response: Response) -&gt; None:` |
| 50 | `    """Clear access, refresh, and transient OAuth cookies."""` |
| 51 | `    secure = settings.cookie_secure` |
| 52 | `    samesite = settings.COOKIE_SAMESITE` |
| 53 | `` |
| 54 | `    response.delete_cookie(` |
| 55 | `        key=ACCESS_COOKIE_NAME,` |
| 56 | `        path=ACCESS_COOKIE_PATH,` |
| 57 | `        domain=_cookie_domain(),` |
| 58 | `        secure=secure,` |
| 59 | `        httponly=True,` |
| 60 | `        samesite=samesite,` |
| 61 | `    )` |
| 62 | `    response.delete_cookie(` |
| 63 | `        key=REFRESH_COOKIE_NAME,` |
| 64 | `        path=REFRESH_COOKIE_PATH,` |
| 65 | `        domain=_cookie_domain(),` |
| 66 | `        secure=secure,` |
| 67 | `        httponly=True,` |
| 68 | `        samesite=samesite,` |
| 69 | `    )` |
| 70 | `    clear_oauth_state_cookie(response)` |
| 71 | `` |
| 72 | `` |
| 73 | `def set_oauth_state_cookie(response: Response, state: str) -&gt; None:` |
| 74 | `    """Bind the OAuth state value to this browser.` |
| 75 | `` |
| 76 | `    SameSite=Lax is required so the cookie is sent on Google's top-level` |
| 77 | `    redirect back to the API, even when the frontend and API are cross-site.` |
| 78 | `    """` |
| 79 | `    response.set_cookie(` |
| 80 | `        key=OAUTH_STATE_COOKIE_NAME,` |
| 81 | `        value=state,` |
| 82 | `        max_age=settings.OAUTH_STATE_EXPIRE_MINUTES * 60,` |
| 83 | `        path=OAUTH_STATE_COOKIE_PATH,` |
| 84 | `        domain=_cookie_domain(),` |
| 85 | `        secure=settings.cookie_secure,` |
| 86 | `        httponly=True,` |
| 87 | `        samesite="lax",` |
| 88 | `    )` |
| 89 | `` |
| 90 | `` |
| 91 | `def clear_oauth_state_cookie(response: Response) -&gt; None:` |
| 92 | `    response.delete_cookie(` |
| 93 | `        key=OAUTH_STATE_COOKIE_NAME,` |
| 94 | `        path=OAUTH_STATE_COOKIE_PATH,` |
| 95 | `        domain=_cookie_domain(),` |
| 96 | `        secure=settings.cookie_secure,` |
| 97 | `        httponly=True,` |
| 98 | `        samesite="lax",` |
| 99 | `    )` |
| 100 | `` |
| 101 | `` |
| 102 | `def set_no_store(response: Response) -&gt; None:` |
| 103 | `    """Prevent browsers and proxies from caching auth responses."""` |
| 104 | `    response.headers["Cache-Control"] = "no-store"` |
| 105 | `    response.headers["Pragma"] = "no-cache"` |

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
