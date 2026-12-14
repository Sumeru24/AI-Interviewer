# File: `src/main.py`

## 1. File Path

- Repository path: `src/main.py`
- Source file line count: 75

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `import logging` |
| 4 | `from contextlib import asynccontextmanager` |
| 6 | `from fastapi import FastAPI` |
| 7 | `from fastapi.middleware.cors import CORSMiddleware` |
| 9 | `from src.api.v1.router import api_router` |
| 10 | `from src.core.config import settings` |
| 11 | `from src.core.database import Base, engine` |
| 12 | `from src.core.logging import setup_logging` |
| 13 | `from src.core.middleware import OriginCheckMiddleware` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 19 | Async function | `lifespan` |
| 67 | Async function | `health_check` |
| 73 | Async function | `root` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Main FastAPI application entry point."""` |
| 2 | `` |
| 3 | `import logging` |
| 4 | `from contextlib import asynccontextmanager` |
| 5 | `` |
| 6 | `from fastapi import FastAPI` |
| 7 | `from fastapi.middleware.cors import CORSMiddleware` |
| 8 | `` |
| 9 | `from src.api.v1.router import api_router` |
| 10 | `from src.core.config import settings` |
| 11 | `from src.core.database import Base, engine` |
| 12 | `from src.core.logging import setup_logging` |
| 13 | `from src.core.middleware import OriginCheckMiddleware` |
| 14 | `` |
| 15 | `logger = logging.getLogger(__name__)` |
| 16 | `` |
| 17 | `` |
| 18 | `@asynccontextmanager` |
| 19 | `async def lifespan(app: FastAPI):` |
| 20 | `    """Application lifespan events."""` |
| 21 | `    # Startup` |
| 22 | `    setup_logging()` |
| 23 | `    # Create database tables if they don't exist (migrations handle schema changes)` |
| 24 | `    # This ensures tables exist even if migrations haven't run yet` |
| 25 | `    async with engine.begin() as conn:` |
| 26 | `        await conn.run_sync(Base.metadata.create_all)` |
| 27 | `` |
| 28 | `    if not settings.google_oauth_configured:` |
| 29 | `        logger.warning(` |
| 30 | `            "Google OAuth is not configured; Google sign-in is disabled"` |
| 31 | `        )` |
| 32 | `    if settings.COOKIE_SAMESITE == "none" and not settings.cookie_secure:` |
| 33 | `        logger.warning(` |
| 34 | `            "COOKIE_SAMESITE=none requires secure cookies; "` |
| 35 | `            "enable HTTPS and COOKIE_SECURE in production"` |
| 36 | `        )` |
| 37 | `` |
| 38 | `    yield` |
| 39 | `    # Shutdown` |
| 40 | `` |
| 41 | `` |
| 42 | `app = FastAPI(` |
| 43 | `    title="InterviewAI API",` |
| 44 | `    description="Voice-based interview preparation platform",` |
| 45 | `    version="0.1.0",` |
| 46 | `    lifespan=lifespan,` |
| 47 | `)` |
| 48 | `` |
| 49 | `# Starlette applies middleware in reverse registration order, so the CORS` |
| 50 | `# middleware is registered last and wraps the origin check.` |
| 51 | `app.add_middleware(OriginCheckMiddleware)` |
| 52 | `app.add_middleware(` |
| 53 | `    CORSMiddleware,` |
| 54 | `    allow_origins=settings.allowed_origins,` |
| 55 | `    allow_credentials=True,` |
| 56 | `    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],` |
| 57 | `    allow_headers=["*"],` |
| 58 | `    expose_headers=["*"],` |
| 59 | `    max_age=600,` |
| 60 | `)` |
| 61 | `` |
| 62 | `# Include API router` |
| 63 | `app.include_router(api_router, prefix="/api/v1")` |
| 64 | `` |
| 65 | `` |
| 66 | `@app.get("/health")` |
| 67 | `async def health_check():` |
| 68 | `    """Health check endpoint."""` |
| 69 | `    return {"status": "healthy", "service": "interviewai"}` |
| 70 | `` |
| 71 | `` |
| 72 | `@app.get("/")` |
| 73 | `async def root():` |
| 74 | `    """Root endpoint."""` |
| 75 | `    return {"message": "InterviewAI API", "version": "0.1.0"}` |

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
