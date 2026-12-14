# File: `src/models/interview.py`

## 1. File Path

- Repository path: `src/models/interview.py`
- Source file line count: 78

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from datetime import datetime` |
| 4 | `from sqlalchemy import String, Text, DateTime, ForeignKey, JSON, Integer` |
| 5 | `from sqlalchemy.orm import Mapped, mapped_column, relationship` |
| 6 | `from sqlalchemy.sql import func` |
| 8 | `from src.core.database import Base` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 11 | Class | `Interview` |
| 77 | Function | `__repr__` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Interview model."""` |
| 2 | `` |
| 3 | `from datetime import datetime` |
| 4 | `from sqlalchemy import String, Text, DateTime, ForeignKey, JSON, Integer` |
| 5 | `from sqlalchemy.orm import Mapped, mapped_column, relationship` |
| 6 | `from sqlalchemy.sql import func` |
| 7 | `` |
| 8 | `from src.core.database import Base` |
| 9 | `` |
| 10 | `` |
| 11 | `class Interview(Base):` |
| 12 | `    """Interview model for storing interview sessions."""` |
| 13 | `` |
| 14 | `    __tablename__ = "interviews"` |
| 15 | `` |
| 16 | `    id: Mapped[int] = mapped_column(primary_key=True, index=True)` |
| 17 | `    user_id: Mapped[int] = mapped_column(` |
| 18 | `        ForeignKey("users.id"), nullable=False, index=True)` |
| 19 | `    resume_id: Mapped[int \| None] = mapped_column(` |
| 20 | `        ForeignKey("resumes.id"), nullable=True, index=True)` |
| 21 | `` |
| 22 | `    title: Mapped[str] = mapped_column(String(255), nullable=False)` |
| 23 | `    status: Mapped[str] = mapped_column(` |
| 24 | `        String(50), default="pending", nullable=False` |
| 25 | `    )  # pending, in_progress, completed, cancelled` |
| 26 | `` |
| 27 | `    conversation_history: Mapped[list \| None] = mapped_column(` |
| 28 | `        JSON, nullable=True, default=list` |
| 29 | `    )` |
| 30 | `    resume_context: Mapped[dict \| None] = mapped_column(JSON, nullable=True)` |
| 31 | `    job_description: Mapped[str \| None] = mapped_column(Text, nullable=True)` |
| 32 | `    question_style: Mapped[str] = mapped_column(` |
| 33 | `        String(20), default="mixed", server_default="mixed", nullable=False` |
| 34 | `    )  # mixed \| technical \| behavioral` |
| 35 | `    duration_minutes: Mapped[int] = mapped_column(` |
| 36 | `        Integer, default=45, server_default="45", nullable=False` |
| 37 | `    )` |
| 38 | `    feedback: Mapped[dict \| None] = mapped_column(JSON, nullable=True)` |
| 39 | `` |
| 40 | `    # Premium Interview Intelligence Report. The legacy ``feedback`` JSON field` |
| 41 | `    # remains in place for analytics/backwards compatibility and receives a` |
| 42 | `    # small score mirror once the full report is ready.` |
| 43 | `    intelligence_report: Mapped[dict \| None] = mapped_column(JSON, nullable=True)` |
| 44 | `    report_status: Mapped[str] = mapped_column(` |
| 45 | `        String(32), default="not_generated", server_default="not_generated", nullable=False` |
| 46 | `    )` |
| 47 | `    report_started_at: Mapped[datetime \| None] = mapped_column(` |
| 48 | `        DateTime(timezone=True), nullable=True` |
| 49 | `    )` |
| 50 | `    report_generated_at: Mapped[datetime \| None] = mapped_column(` |
| 51 | `        DateTime(timezone=True), nullable=True` |
| 52 | `    )` |
| 53 | `    report_error: Mapped[str \| None] = mapped_column(Text, nullable=True)` |
| 54 | `` |
| 55 | `    turn_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)` |
| 56 | `` |
| 57 | `    started_at: Mapped[datetime \| None] = mapped_column(` |
| 58 | `        DateTime(timezone=True), nullable=True)` |
| 59 | `    completed_at: Mapped[datetime \| None] = mapped_column(` |
| 60 | `        DateTime(timezone=True), nullable=True)` |
| 61 | `` |
| 62 | `    created_at: Mapped[datetime] = mapped_column(` |
| 63 | `        DateTime(timezone=True), server_default=func.now(), nullable=False` |
| 64 | `    )` |
| 65 | `    updated_at: Mapped[datetime] = mapped_column(` |
| 66 | `        DateTime(timezone=True),` |
| 67 | `        server_default=func.now(),` |
| 68 | `        onupdate=func.now(),` |
| 69 | `        nullable=False,` |
| 70 | `    )` |
| 71 | `` |
| 72 | `    # Relationships` |
| 73 | `    user: Mapped["User"] = relationship("User", back_populates="interviews")` |
| 74 | `    resume: Mapped["Resume \| None"] = relationship(` |
| 75 | `        "Resume", back_populates="interviews")` |
| 76 | `` |
| 77 | `    def __repr__(self) -&gt; str:` |
| 78 | `        return f"&lt;Interview(id={self.id}, user_id={self.user_id}, status={self.status})&gt;"` |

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
