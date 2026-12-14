# File: `src/api/v1/dependencies.py`

## 1. File Path

- Repository path: `src/api/v1/dependencies.py`
- Source file line count: 80

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import Annotated` |
| 5 | `from fastapi import Depends, HTTPException, Request, Security, status` |
| 6 | `from fastapi.security import (
    APIKeyCookie,
    HTTPAuthorizationCredentials,
    HTTPBearer,
)` |
| 11 | `from sqlalchemy import select` |
| 12 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 14 | `from src.core.cookies import ACCESS_COOKIE_NAME` |
| 15 | `from src.core.database import get_db` |
| 16 | `from src.core.security import ACCESS_TOKEN_TYPE, decode_access_token` |
| 17 | `from src.models.user import User` |
| 18 | `from src.services.auth.sessions import get_session_by_id, session_is_active` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 24 | Function | `unauthorized` |
| 32 | Async function | `get_current_user` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Shared dependencies for API endpoints."""` |
| 2 | `` |
| 3 | `from typing import Annotated` |
| 4 | `` |
| 5 | `from fastapi import Depends, HTTPException, Request, Security, status` |
| 6 | `from fastapi.security import (` |
| 7 | `    APIKeyCookie,` |
| 8 | `    HTTPAuthorizationCredentials,` |
| 9 | `    HTTPBearer,` |
| 10 | `)` |
| 11 | `from sqlalchemy import select` |
| 12 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 13 | `` |
| 14 | `from src.core.cookies import ACCESS_COOKIE_NAME` |
| 15 | `from src.core.database import get_db` |
| 16 | `from src.core.security import ACCESS_TOKEN_TYPE, decode_access_token` |
| 17 | `from src.models.user import User` |
| 18 | `from src.services.auth.sessions import get_session_by_id, session_is_active` |
| 19 | `` |
| 20 | `bearer_scheme = HTTPBearer(auto_error=False)` |
| 21 | `cookie_scheme = APIKeyCookie(name=ACCESS_COOKIE_NAME, auto_error=False)` |
| 22 | `` |
| 23 | `` |
| 24 | `def unauthorized(detail: str = "Not authenticated") -&gt; HTTPException:` |
| 25 | `    return HTTPException(` |
| 26 | `        status_code=status.HTTP_401_UNAUTHORIZED,` |
| 27 | `        detail=detail,` |
| 28 | `        headers={"WWW-Authenticate": "Bearer"},` |
| 29 | `    )` |
| 30 | `` |
| 31 | `` |
| 32 | `async def get_current_user(` |
| 33 | `    request: Request,` |
| 34 | `    cookie_token: Annotated[` |
| 35 | `        str \| None, Security(cookie_scheme)` |
| 36 | `    ] = None,` |
| 37 | `    credentials: Annotated[` |
| 38 | `        HTTPAuthorizationCredentials \| None, Security(bearer_scheme)` |
| 39 | `    ] = None,` |
| 40 | `    db: AsyncSession = Depends(get_db),` |
| 41 | `) -&gt; User:` |
| 42 | `    """Resolve the current user from an HttpOnly cookie or legacy Bearer token."""` |
| 43 | `    token = cookie_token or (` |
| 44 | `        credentials.credentials if credentials is not None else None` |
| 45 | `    )` |
| 46 | `    if not token:` |
| 47 | `        raise unauthorized()` |
| 48 | `` |
| 49 | `    payload = decode_access_token(token)` |
| 50 | `    if not payload:` |
| 51 | `        raise unauthorized("Invalid or expired token")` |
| 52 | `` |
| 53 | `    token_type = payload.get("type")` |
| 54 | `    if token_type not in (None, ACCESS_TOKEN_TYPE):` |
| 55 | `        raise unauthorized("Invalid token type")` |
| 56 | `` |
| 57 | `    try:` |
| 58 | `        user_id = int(payload.get("sub"))` |
| 59 | `    except (TypeError, ValueError):` |
| 60 | `        raise unauthorized("Invalid token subject")` |
| 61 | `` |
| 62 | `    session_id = payload.get("sid")` |
| 63 | `    if session_id:` |
| 64 | `        session = await get_session_by_id(db, str(session_id))` |
| 65 | `        if not session or session.user_id != user_id or not session_is_active(session):` |
| 66 | `            raise unauthorized("Session expired or revoked")` |
| 67 | `` |
| 68 | `    result = await db.execute(select(User).where(User.id == user_id))` |
| 69 | `    user = result.scalar_one_or_none()` |
| 70 | `` |
| 71 | `    if not user:` |
| 72 | `        raise unauthorized()` |
| 73 | `` |
| 74 | `    if not user.is_active:` |
| 75 | `        raise HTTPException(` |
| 76 | `            status_code=status.HTTP_403_FORBIDDEN,` |
| 77 | `            detail="User account is inactive",` |
| 78 | `        )` |
| 79 | `` |
| 80 | `    return user` |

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
