# File: `alembic/versions/add_question_style_to_interviews.py`

## 1. File Path

- Repository path: `alembic/versions/add_question_style_to_interviews.py`
- Source file line count: 46

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 8 | `from typing import Sequence, Union` |
| 10 | `from alembic import op` |
| 11 | `import sqlalchemy as sa` |
| 22 | `from sqlalchemy import inspect` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 20 | Function | `upgrade` |
| 45 | Function | `downgrade` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Add question_style to interviews` |
| 2 | `` |
| 3 | `Revision ID: add_question_style_001` |
| 4 | `Revises: add_job_desc_001` |
| 5 | `Create Date: 2026-12-12 00:00:00.000000` |
| 6 | `` |
| 7 | `"""` |
| 8 | `from typing import Sequence, Union` |
| 9 | `` |
| 10 | `from alembic import op` |
| 11 | `import sqlalchemy as sa` |
| 12 | `` |
| 13 | `# revision identifiers, used by Alembic.` |
| 14 | `revision: str = 'add_question_style_001'` |
| 15 | `down_revision: Union[str, None] = 'add_job_desc_001'` |
| 16 | `branch_labels: Union[str, Sequence[str], None] = None` |
| 17 | `depends_on: Union[str, Sequence[str], None] = None` |
| 18 | `` |
| 19 | `` |
| 20 | `def upgrade() -&gt; None:` |
| 21 | `    # Check if table exists before adding column (idempotent migration)` |
| 22 | `    from sqlalchemy import inspect` |
| 23 | `    conn = op.get_bind()` |
| 24 | `    inspector = inspect(conn)` |
| 25 | `    tables = inspector.get_table_names()` |
| 26 | `` |
| 27 | `    if 'interviews' not in tables:` |
| 28 | `        # Table doesn't exist yet, skip (will be created by Base.metadata.create_all in main.py)` |
| 29 | `        return` |
| 30 | `` |
| 31 | `    # Check if column already exists` |
| 32 | `    columns = [col['name'] for col in inspector.get_columns('interviews')]` |
| 33 | `    if 'question_style' not in columns:` |
| 34 | `        op.add_column(` |
| 35 | `            'interviews',` |
| 36 | `            sa.Column(` |
| 37 | `                'question_style',` |
| 38 | `                sa.String(length=20),` |
| 39 | `                server_default='mixed',` |
| 40 | `                nullable=False,` |
| 41 | `            ),` |
| 42 | `        )` |
| 43 | `` |
| 44 | `` |
| 45 | `def downgrade() -&gt; None:` |
| 46 | `    op.drop_column('interviews', 'question_style')` |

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
