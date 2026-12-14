# File: `alembic/versions/add_interview_duration_001.py`

## 1. File Path

- Repository path: `alembic/versions/add_interview_duration_001.py`
- Source file line count: 48

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 8 | `from collections.abc import Sequence` |
| 10 | `import sqlalchemy as sa` |
| 11 | `from alembic import op` |
| 12 | `from sqlalchemy import inspect` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 21 | Function | `upgrade` |
| 40 | Function | `downgrade` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Add per-interview duration` |
| 2 | `` |
| 3 | `Revision ID: add_interview_duration_001` |
| 4 | `Revises: add_intelligence_report_001` |
| 5 | `Create Date: 2026-12-13 12:00:00.000000` |
| 6 | `` |
| 7 | `"""` |
| 8 | `from collections.abc import Sequence` |
| 9 | `` |
| 10 | `import sqlalchemy as sa` |
| 11 | `from alembic import op` |
| 12 | `from sqlalchemy import inspect` |
| 13 | `` |
| 14 | `# revision identifiers, used by Alembic.` |
| 15 | `revision: str = "add_interview_duration_001"` |
| 16 | `down_revision: str \| None = "add_intelligence_report_001"` |
| 17 | `branch_labels: str \| Sequence[str] \| None = None` |
| 18 | `depends_on: str \| Sequence[str] \| None = None` |
| 19 | `` |
| 20 | `` |
| 21 | `def upgrade() -&gt; None:` |
| 22 | `    conn = op.get_bind()` |
| 23 | `    inspector = inspect(conn)` |
| 24 | `    if "interviews" not in inspector.get_table_names():` |
| 25 | `        return` |
| 26 | `` |
| 27 | `    columns = {column["name"] for column in inspector.get_columns("interviews")}` |
| 28 | `    if "duration_minutes" not in columns:` |
| 29 | `        op.add_column(` |
| 30 | `            "interviews",` |
| 31 | `            sa.Column(` |
| 32 | `                "duration_minutes",` |
| 33 | `                sa.Integer(),` |
| 34 | `                server_default="45",` |
| 35 | `                nullable=False,` |
| 36 | `            ),` |
| 37 | `        )` |
| 38 | `` |
| 39 | `` |
| 40 | `def downgrade() -&gt; None:` |
| 41 | `    conn = op.get_bind()` |
| 42 | `    inspector = inspect(conn)` |
| 43 | `    if "interviews" not in inspector.get_table_names():` |
| 44 | `        return` |
| 45 | `` |
| 46 | `    columns = {column["name"] for column in inspector.get_columns("interviews")}` |
| 47 | `    if "duration_minutes" in columns:` |
| 48 | `        op.drop_column("interviews", "duration_minutes")` |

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
