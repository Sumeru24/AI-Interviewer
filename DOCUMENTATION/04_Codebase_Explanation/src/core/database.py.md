# File: `src/core/database.py`

## 1. File Path

- Repository path: `src/core/database.py`
- Source file line count: 50

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker` |
| 4 | `from sqlalchemy.orm import DeclarativeBase` |
| 6 | `from src.core.config import settings` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 33 | Class | `Base` |
| 39 | Async function | `get_db` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Database configuration and session management."""` |
| 2 | `` |
| 3 | `from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker` |
| 4 | `from sqlalchemy.orm import DeclarativeBase` |
| 5 | `` |
| 6 | `from src.core.config import settings` |
| 7 | `` |
| 8 | `` |
| 9 | `# Create async engine` |
| 10 | `# Replace postgresql:// with postgresql+asyncpg:// for async support` |
| 11 | `database_url = settings.DATABASE_URL` |
| 12 | `if database_url.startswith("postgresql://"):` |
| 13 | `    database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)` |
| 14 | `` |
| 15 | `engine = create_async_engine(` |
| 16 | `    database_url,` |
| 17 | `    echo=settings.ENVIRONMENT == "development",` |
| 18 | `    pool_pre_ping=True,` |
| 19 | `    pool_size=10,` |
| 20 | `    max_overflow=20,` |
| 21 | `)` |
| 22 | `` |
| 23 | `# Create session factory` |
| 24 | `AsyncSessionLocal = async_sessionmaker(` |
| 25 | `    engine,` |
| 26 | `    class_=AsyncSession,` |
| 27 | `    expire_on_commit=False,` |
| 28 | `    autocommit=False,` |
| 29 | `    autoflush=False,` |
| 30 | `)` |
| 31 | `` |
| 32 | `` |
| 33 | `class Base(DeclarativeBase):` |
| 34 | `    """Base class for all database models."""` |
| 35 | `` |
| 36 | `    pass` |
| 37 | `` |
| 38 | `` |
| 39 | `async def get_db() -&gt; AsyncSession:` |
| 40 | `    """Dependency for getting database session."""` |
| 41 | `    async with AsyncSessionLocal() as session:` |
| 42 | `        try:` |
| 43 | `            yield session` |
| 44 | `            await session.commit()` |
| 45 | `        except Exception:` |
| 46 | `            await session.rollback()` |
| 47 | `            raise` |
| 48 | `        finally:` |
| 49 | `            await session.close()` |
| 50 | `` |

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
