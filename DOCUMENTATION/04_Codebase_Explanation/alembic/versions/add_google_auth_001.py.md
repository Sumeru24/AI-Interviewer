# File: `alembic/versions/add_google_auth_001.py`

## 1. File Path

- Repository path: `alembic/versions/add_google_auth_001.py`
- Source file line count: 184

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 8 | `from collections.abc import Sequence` |
| 10 | `import sqlalchemy as sa` |
| 11 | `from sqlalchemy import inspect, text` |
| 13 | `from alembic import op` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 22 | Function | `_index_names` |
| 26 | Function | `upgrade` |
| 144 | Function | `downgrade` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Add Google identity fields and database-backed auth sessions` |
| 2 | `` |
| 3 | `Revision ID: add_google_auth_001` |
| 4 | `Revises: add_question_style_001` |
| 5 | `Create Date: 2026-12-13 00:00:00.000000` |
| 6 | `` |
| 7 | `"""` |
| 8 | `from collections.abc import Sequence` |
| 9 | `` |
| 10 | `import sqlalchemy as sa` |
| 11 | `from sqlalchemy import inspect, text` |
| 12 | `` |
| 13 | `from alembic import op` |
| 14 | `` |
| 15 | `# revision identifiers, used by Alembic.` |
| 16 | `revision: str = "add_google_auth_001"` |
| 17 | `down_revision: str \| None = "add_question_style_001"` |
| 18 | `branch_labels: str \| Sequence[str] \| None = None` |
| 19 | `depends_on: str \| Sequence[str] \| None = None` |
| 20 | `` |
| 21 | `` |
| 22 | `def _index_names(inspector, table_name: str) -&gt; set[str]:` |
| 23 | `    return {index["name"] for index in inspector.get_indexes(table_name)}` |
| 24 | `` |
| 25 | `` |
| 26 | `def upgrade() -&gt; None:` |
| 27 | `    conn = op.get_bind()` |
| 28 | `    inspector = inspect(conn)` |
| 29 | `    tables = inspector.get_table_names()` |
| 30 | `` |
| 31 | `    # Fresh databases are created by Base.metadata.create_all; users must` |
| 32 | `    # exist before we can alter it or add a foreign-key table.` |
| 33 | `    if "users" not in tables:` |
| 34 | `        return` |
| 35 | `` |
| 36 | `    columns = {col["name"]: col for col in inspector.get_columns("users")}` |
| 37 | `` |
| 38 | `    if "google_id" not in columns:` |
| 39 | `        op.add_column(` |
| 40 | `            "users", sa.Column("google_id", sa.String(length=255), nullable=True)` |
| 41 | `        )` |
| 42 | `    if "avatar_url" not in columns:` |
| 43 | `        op.add_column(` |
| 44 | `            "users", sa.Column("avatar_url", sa.String(length=2048), nullable=True)` |
| 45 | `        )` |
| 46 | `    if "auth_provider" not in columns:` |
| 47 | `        op.add_column(` |
| 48 | `            "users",` |
| 49 | `            sa.Column(` |
| 50 | `                "auth_provider",` |
| 51 | `                sa.String(length=20),` |
| 52 | `                server_default="local",` |
| 53 | `                nullable=False,` |
| 54 | `            ),` |
| 55 | `        )` |
| 56 | `    if "last_login_at" not in columns:` |
| 57 | `        op.add_column(` |
| 58 | `            "users",` |
| 59 | `            sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True),` |
| 60 | `        )` |
| 61 | `` |
| 62 | `    if not columns.get("hashed_password", {}).get("nullable", True):` |
| 63 | `        op.alter_column(` |
| 64 | `            "users",` |
| 65 | `            "hashed_password",` |
| 66 | `            existing_type=sa.String(length=255),` |
| 67 | `            nullable=True,` |
| 68 | `        )` |
| 69 | `` |
| 70 | `    inspector = inspect(conn)` |
| 71 | `    index_names = _index_names(inspector, "users")` |
| 72 | `    if "ix_users_google_id" not in index_names:` |
| 73 | `        op.create_index(` |
| 74 | `            "ix_users_google_id", "users", ["google_id"], unique=True` |
| 75 | `        )` |
| 76 | `` |
| 77 | `    if "ix_users_email_lower" not in index_names:` |
| 78 | `        duplicates = conn.execute(` |
| 79 | `            text(` |
| 80 | `                "SELECT lower(email) AS normalized_email, count(*) AS total "` |
| 81 | `                "FROM users GROUP BY lower(email) HAVING count(*) &gt; 1 LIMIT 1"` |
| 82 | `            )` |
| 83 | `        ).first()` |
| 84 | `        if duplicates:` |
| 85 | `            raise RuntimeError(` |
| 86 | `                "Cannot create case-insensitive email index: duplicate "` |
| 87 | `                f"emails exist for {duplicates[0]!r}"` |
| 88 | `            )` |
| 89 | `        op.create_index(` |
| 90 | `            "ix_users_email_lower",` |
| 91 | `            "users",` |
| 92 | `            [sa.text("lower(email)")],` |
| 93 | `            unique=True,` |
| 94 | `        )` |
| 95 | `` |
| 96 | `    if "auth_sessions" not in tables:` |
| 97 | `        op.create_table(` |
| 98 | `            "auth_sessions",` |
| 99 | `            sa.Column("id", sa.String(length=64), nullable=False),` |
| 100 | `            sa.Column("user_id", sa.Integer(), nullable=False),` |
| 101 | `            sa.Column(` |
| 102 | `                "refresh_token_hash", sa.String(length=64), nullable=False` |
| 103 | `            ),` |
| 104 | `            sa.Column(` |
| 105 | `                "expires_at", sa.DateTime(timezone=True), nullable=False` |
| 106 | `            ),` |
| 107 | `            sa.Column(` |
| 108 | `                "created_at",` |
| 109 | `                sa.DateTime(timezone=True),` |
| 110 | `                server_default=sa.text("now()"),` |
| 111 | `                nullable=False,` |
| 112 | `            ),` |
| 113 | `            sa.Column(` |
| 114 | `                "last_used_at", sa.DateTime(timezone=True), nullable=True` |
| 115 | `            ),` |
| 116 | `            sa.Column(` |
| 117 | `                "revoked_at", sa.DateTime(timezone=True), nullable=True` |
| 118 | `            ),` |
| 119 | `            sa.ForeignKeyConstraint(` |
| 120 | `                ["user_id"], ["users.id"], ondelete="CASCADE"` |
| 121 | `            ),` |
| 122 | `            sa.PrimaryKeyConstraint("id"),` |
| 123 | `        )` |
| 124 | `        op.create_index(` |
| 125 | `            "ix_auth_sessions_user_id",` |
| 126 | `            "auth_sessions",` |
| 127 | `            ["user_id"],` |
| 128 | `            unique=False,` |
| 129 | `        )` |
| 130 | `        op.create_index(` |
| 131 | `            "ix_auth_sessions_refresh_token_hash",` |
| 132 | `            "auth_sessions",` |
| 133 | `            ["refresh_token_hash"],` |
| 134 | `            unique=True,` |
| 135 | `        )` |
| 136 | `        op.create_index(` |
| 137 | `            "ix_auth_sessions_expires_at",` |
| 138 | `            "auth_sessions",` |
| 139 | `            ["expires_at"],` |
| 140 | `            unique=False,` |
| 141 | `        )` |
| 142 | `` |
| 143 | `` |
| 144 | `def downgrade() -&gt; None:` |
| 145 | `    conn = op.get_bind()` |
| 146 | `    inspector = inspect(conn)` |
| 147 | `    tables = inspector.get_table_names()` |
| 148 | `` |
| 149 | `    if "auth_sessions" in tables:` |
| 150 | `        op.drop_table("auth_sessions")` |
| 151 | `` |
| 152 | `    if "users" not in tables:` |
| 153 | `        return` |
| 154 | `` |
| 155 | `    index_names = _index_names(inspector, "users")` |
| 156 | `    if "ix_users_email_lower" in index_names:` |
| 157 | `        op.drop_index("ix_users_email_lower", table_name="users")` |
| 158 | `    if "ix_users_google_id" in index_names:` |
| 159 | `        op.drop_index("ix_users_google_id", table_name="users")` |
| 160 | `` |
| 161 | `    columns = {col["name"]: col for col in inspector.get_columns("users")}` |
| 162 | `    if "last_login_at" in columns:` |
| 163 | `        op.drop_column("users", "last_login_at")` |
| 164 | `    if "auth_provider" in columns:` |
| 165 | `        op.drop_column("users", "auth_provider")` |
| 166 | `    if "avatar_url" in columns:` |
| 167 | `        op.drop_column("users", "avatar_url")` |
| 168 | `    if "google_id" in columns:` |
| 169 | `        op.drop_column("users", "google_id")` |
| 170 | `` |
| 171 | `    null_passwords = conn.execute(` |
| 172 | `        text("SELECT count(*) FROM users WHERE hashed_password IS NULL")` |
| 173 | `    ).scalar()` |
| 174 | `    if null_passwords:` |
| 175 | `        raise RuntimeError(` |
| 176 | `            "Cannot restore hashed_password NOT NULL while Google-only "` |
| 177 | `            "accounts exist"` |
| 178 | `        )` |
| 179 | `    op.alter_column(` |
| 180 | `        "users",` |
| 181 | `        "hashed_password",` |
| 182 | `        existing_type=sa.String(length=255),` |
| 183 | `        nullable=False,` |
| 184 | `    )` |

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
