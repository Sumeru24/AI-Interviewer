# File: `src/services/auth/sessions.py`

## 1. File Path

- Repository path: `src/services/auth/sessions.py`
- Source file line count: 120

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from __future__ import annotations` |
| 5 | `import secrets` |
| 6 | `from datetime import UTC, datetime, timedelta` |
| 8 | `from sqlalchemy import select` |
| 9 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 10 | `from sqlalchemy.orm import selectinload` |
| 12 | `from src.core.config import settings` |
| 13 | `from src.core.security import create_access_token, hash_token` |
| 14 | `from src.models.auth_session import AuthSession` |
| 15 | `from src.models.user import User` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 18 | Function | `utc_now` |
| 22 | Function | `ensure_aware` |
| 29 | Function | `session_is_active` |
| 36 | Async function | `create_session` |
| 57 | Function | `create_session_access_token` |
| 68 | Async function | `get_session_by_id` |
| 77 | Async function | `get_active_session_by_refresh_token` |
| 91 | Async function | `rotate_refresh_token` |
| 102 | Async function | `revoke_session` |
| 108 | Async function | `revoke_session_by_refresh_token` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Database-backed authentication session operations."""` |
| 2 | `` |
| 3 | `from __future__ import annotations` |
| 4 | `` |
| 5 | `import secrets` |
| 6 | `from datetime import UTC, datetime, timedelta` |
| 7 | `` |
| 8 | `from sqlalchemy import select` |
| 9 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 10 | `from sqlalchemy.orm import selectinload` |
| 11 | `` |
| 12 | `from src.core.config import settings` |
| 13 | `from src.core.security import create_access_token, hash_token` |
| 14 | `from src.models.auth_session import AuthSession` |
| 15 | `from src.models.user import User` |
| 16 | `` |
| 17 | `` |
| 18 | `def utc_now() -&gt; datetime:` |
| 19 | `    return datetime.now(UTC)` |
| 20 | `` |
| 21 | `` |
| 22 | `def ensure_aware(value: datetime) -&gt; datetime:` |
| 23 | `    """Normalize timestamps returned as naive by some test databases."""` |
| 24 | `    if value.tzinfo is None:` |
| 25 | `        return value.replace(tzinfo=UTC)` |
| 26 | `    return value` |
| 27 | `` |
| 28 | `` |
| 29 | `def session_is_active(session: AuthSession) -&gt; bool:` |
| 30 | `    now = utc_now()` |
| 31 | `    if session.revoked_at is not None:` |
| 32 | `        return False` |
| 33 | `    return ensure_aware(session.expires_at) &gt; now` |
| 34 | `` |
| 35 | `` |
| 36 | `async def create_session(` |
| 37 | `    db: AsyncSession,` |
| 38 | `    user_id: int,` |
| 39 | `    *,` |
| 40 | `    refresh_expires_days: int \| None = None,` |
| 41 | `) -&gt; tuple[AuthSession, str]:` |
| 42 | `    """Create a new session and return it with its plaintext refresh token."""` |
| 43 | `    refresh_token = secrets.token_urlsafe(48)` |
| 44 | `    expires_days = refresh_expires_days or settings.REFRESH_TOKEN_EXPIRE_DAYS` |
| 45 | `` |
| 46 | `    session = AuthSession(` |
| 47 | `        id=secrets.token_urlsafe(32),` |
| 48 | `        user_id=user_id,` |
| 49 | `        refresh_token_hash=hash_token(refresh_token),` |
| 50 | `        expires_at=utc_now() + timedelta(days=expires_days),` |
| 51 | `    )` |
| 52 | `    db.add(session)` |
| 53 | `    await db.flush()` |
| 54 | `    return session, refresh_token` |
| 55 | `` |
| 56 | `` |
| 57 | `def create_session_access_token(user: User, session: AuthSession) -&gt; str:` |
| 58 | `    """Issue a short-lived JWT bound to the server-side session."""` |
| 59 | `    return create_access_token(` |
| 60 | `        data={` |
| 61 | `            "sub": str(user.id),` |
| 62 | `            "email": user.email,` |
| 63 | `            "sid": session.id,` |
| 64 | `        }` |
| 65 | `    )` |
| 66 | `` |
| 67 | `` |
| 68 | `async def get_session_by_id(` |
| 69 | `    db: AsyncSession, session_id: str` |
| 70 | `) -&gt; AuthSession \| None:` |
| 71 | `    result = await db.execute(` |
| 72 | `        select(AuthSession).where(AuthSession.id == session_id)` |
| 73 | `    )` |
| 74 | `    return result.scalar_one_or_none()` |
| 75 | `` |
| 76 | `` |
| 77 | `async def get_active_session_by_refresh_token(` |
| 78 | `    db: AsyncSession, refresh_token: str` |
| 79 | `) -&gt; AuthSession \| None:` |
| 80 | `    result = await db.execute(` |
| 81 | `        select(AuthSession)` |
| 82 | `        .options(selectinload(AuthSession.user))` |
| 83 | `        .where(AuthSession.refresh_token_hash == hash_token(refresh_token))` |
| 84 | `    )` |
| 85 | `    session = result.scalar_one_or_none()` |
| 86 | `    if not session or not session_is_active(session):` |
| 87 | `        return None` |
| 88 | `    return session` |
| 89 | `` |
| 90 | `` |
| 91 | `async def rotate_refresh_token(` |
| 92 | `    db: AsyncSession, session: AuthSession` |
| 93 | `) -&gt; str:` |
| 94 | `    """Replace a session's refresh token and return the new plaintext token."""` |
| 95 | `    refresh_token = secrets.token_urlsafe(48)` |
| 96 | `    session.refresh_token_hash = hash_token(refresh_token)` |
| 97 | `    session.last_used_at = utc_now()` |
| 98 | `    await db.flush()` |
| 99 | `    return refresh_token` |
| 100 | `` |
| 101 | `` |
| 102 | `async def revoke_session(db: AsyncSession, session: AuthSession) -&gt; None:` |
| 103 | `    if session.revoked_at is None:` |
| 104 | `        session.revoked_at = utc_now()` |
| 105 | `        await db.flush()` |
| 106 | `` |
| 107 | `` |
| 108 | `async def revoke_session_by_refresh_token(` |
| 109 | `    db: AsyncSession, refresh_token: str` |
| 110 | `) -&gt; bool:` |
| 111 | `    result = await db.execute(` |
| 112 | `        select(AuthSession).where(` |
| 113 | `            AuthSession.refresh_token_hash == hash_token(refresh_token)` |
| 114 | `        )` |
| 115 | `    )` |
| 116 | `    session = result.scalar_one_or_none()` |
| 117 | `    if not session:` |
| 118 | `        return False` |
| 119 | `    await revoke_session(db, session)` |
| 120 | `    return True` |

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
