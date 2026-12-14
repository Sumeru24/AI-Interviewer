# File: `src/models/resume.py`

## 1. File Path

- Repository path: `src/models/resume.py`
- Source file line count: 50

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from datetime import datetime` |
| 4 | `from sqlalchemy import String, Text, DateTime, ForeignKey, JSON` |
| 5 | `from sqlalchemy.orm import Mapped, mapped_column, relationship` |
| 6 | `from sqlalchemy.sql import func` |
| 8 | `from src.core.database import Base` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Class | `Resume` |
| 48 | Function | `__repr__` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Resume model."""` |
| 2 | `` |
| 3 | `from datetime import datetime` |
| 4 | `from sqlalchemy import String, Text, DateTime, ForeignKey, JSON` |
| 5 | `from sqlalchemy.orm import Mapped, mapped_column, relationship` |
| 6 | `from sqlalchemy.sql import func` |
| 7 | `` |
| 8 | `from src.core.database import Base` |
| 9 | `` |
| 10 | `` |
| 11 | `class Resume(Base):` |
| 12 | `    """Resume model for storing uploaded resumes and extracted data."""` |
| 13 | `` |
| 14 | `    __tablename__ = "resumes"` |
| 15 | `` |
| 16 | `    id: Mapped[int] = mapped_column(primary_key=True, index=True)` |
| 17 | `    user_id: Mapped[int] = mapped_column(` |
| 18 | `        ForeignKey("users.id"), nullable=False, index=True)` |
| 19 | `    file_name: Mapped[str] = mapped_column(String(255), nullable=False)` |
| 20 | `    file_path: Mapped[str] = mapped_column(String(512), nullable=False)` |
| 21 | `    file_size: Mapped[int] = mapped_column(nullable=False)` |
| 22 | `    file_type: Mapped[str] = mapped_column(String(50), nullable=False)` |
| 23 | `` |
| 24 | `    extracted_data: Mapped[dict \| None] = mapped_column(JSON, nullable=True)` |
| 25 | `` |
| 26 | `    # Analysis metadata` |
| 27 | `    analysis_status: Mapped[str] = mapped_column(` |
| 28 | `        String(50), default="pending", nullable=False` |
| 29 | `    )  # pending, processing, completed, failed` |
| 30 | `    analysis_error: Mapped[str \| None] = mapped_column(Text, nullable=True)` |
| 31 | `` |
| 32 | `    created_at: Mapped[datetime] = mapped_column(` |
| 33 | `        DateTime(timezone=True), server_default=func.now(), nullable=False` |
| 34 | `    )` |
| 35 | `    updated_at: Mapped[datetime] = mapped_column(` |
| 36 | `        DateTime(timezone=True),` |
| 37 | `        server_default=func.now(),` |
| 38 | `        onupdate=func.now(),` |
| 39 | `        nullable=False,` |
| 40 | `    )` |
| 41 | `` |
| 42 | `    # Relationships` |
| 43 | `    user: Mapped["User"] = relationship("User", back_populates="resumes")` |
| 44 | `    interviews: Mapped[list["Interview"]] = relationship(` |
| 45 | `        "Interview", back_populates="resume"` |
| 46 | `    )` |
| 47 | `` |
| 48 | `    def __repr__(self) -&gt; str:` |
| 49 | `        return f"&lt;Resume(id={self.id}, user_id={self.user_id}, file_name={self.file_name})&gt;"` |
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
