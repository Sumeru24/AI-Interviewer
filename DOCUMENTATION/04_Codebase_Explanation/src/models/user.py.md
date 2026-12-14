# File: `src/models/user.py`

## 1. File Path

- Repository path: `src/models/user.py`
- Source file line count: 64

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from datetime import datetime` |
| 5 | `from sqlalchemy import Boolean, DateTime, Index, String, func` |
| 6 | `from sqlalchemy.orm import Mapped, mapped_column, relationship` |
| 7 | `from sqlalchemy.sql import func as sql_func` |
| 9 | `from src.core.database import Base` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 12 | Class | `User` |
| 58 | Function | `__repr__` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""User model."""` |
| 2 | `` |
| 3 | `from datetime import datetime` |
| 4 | `` |
| 5 | `from sqlalchemy import Boolean, DateTime, Index, String, func` |
| 6 | `from sqlalchemy.orm import Mapped, mapped_column, relationship` |
| 7 | `from sqlalchemy.sql import func as sql_func` |
| 8 | `` |
| 9 | `from src.core.database import Base` |
| 10 | `` |
| 11 | `` |
| 12 | `class User(Base):` |
| 13 | `    """User model for authentication and profile management."""` |
| 14 | `` |
| 15 | `    __tablename__ = "users"` |
| 16 | `` |
| 17 | `    id: Mapped[int] = mapped_column(primary_key=True, index=True)` |
| 18 | `    email: Mapped[str] = mapped_column(` |
| 19 | `        String(255), unique=True, index=True, nullable=False` |
| 20 | `    )` |
| 21 | `    # Google-only accounts have no password. Existing password accounts keep` |
| 22 | `    # their hash and can optionally link a Google identity as well.` |
| 23 | `    hashed_password: Mapped[str \| None] = mapped_column(String(255), nullable=True)` |
| 24 | `    full_name: Mapped[str \| None] = mapped_column(String(255), nullable=True)` |
| 25 | `    avatar_url: Mapped[str \| None] = mapped_column(String(2048), nullable=True)` |
| 26 | `    google_id: Mapped[str \| None] = mapped_column(` |
| 27 | `        String(255), unique=True, index=True, nullable=True` |
| 28 | `    )` |
| 29 | `    auth_provider: Mapped[str] = mapped_column(` |
| 30 | `        String(20), default="local", server_default="local", nullable=False` |
| 31 | `    )` |
| 32 | `    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)` |
| 33 | `    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)` |
| 34 | `    last_login_at: Mapped[datetime \| None] = mapped_column(` |
| 35 | `        DateTime(timezone=True), nullable=True` |
| 36 | `    )` |
| 37 | `    created_at: Mapped[datetime] = mapped_column(` |
| 38 | `        DateTime(timezone=True), server_default=sql_func.now(), nullable=False` |
| 39 | `    )` |
| 40 | `    updated_at: Mapped[datetime] = mapped_column(` |
| 41 | `        DateTime(timezone=True),` |
| 42 | `        server_default=sql_func.now(),` |
| 43 | `        onupdate=sql_func.now(),` |
| 44 | `        nullable=False,` |
| 45 | `    )` |
| 46 | `` |
| 47 | `    # Relationships` |
| 48 | `    resumes: Mapped[list["Resume"]] = relationship(` |
| 49 | `        "Resume", back_populates="user", cascade="all, delete-orphan"` |
| 50 | `    )` |
| 51 | `    interviews: Mapped[list["Interview"]] = relationship(` |
| 52 | `        "Interview", back_populates="user", cascade="all, delete-orphan"` |
| 53 | `    )` |
| 54 | `    sessions: Mapped[list["AuthSession"]] = relationship(` |
| 55 | `        "AuthSession", back_populates="user", cascade="all, delete-orphan"` |
| 56 | `    )` |
| 57 | `` |
| 58 | `    def __repr__(self) -&gt; str:` |
| 59 | `        return f"&lt;User(id={self.id}, email={self.email})&gt;"` |
| 60 | `` |
| 61 | `` |
| 62 | `# Case-insensitive duplicate protection. Application code normalizes emails,` |
| 63 | `# and this index closes the race window for concurrent registrations.` |
| 64 | `Index("ix_users_email_lower", func.lower(User.email), unique=True)` |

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
