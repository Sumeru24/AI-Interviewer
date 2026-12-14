"""Add Google identity fields and database-backed auth sessions

Revision ID: add_google_auth_001
Revises: add_question_style_001
Create Date: 2026-12-13 00:00:00.000000

"""
from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy import inspect, text

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "add_google_auth_001"
down_revision: str | None = "add_question_style_001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _index_names(inspector, table_name: str) -> set[str]:
    return {index["name"] for index in inspector.get_indexes(table_name)}


def upgrade() -> None:
    conn = op.get_bind()
    inspector = inspect(conn)
    tables = inspector.get_table_names()

    # Fresh databases are created by Base.metadata.create_all; users must
    # exist before we can alter it or add a foreign-key table.
    if "users" not in tables:
        return

    columns = {col["name"]: col for col in inspector.get_columns("users")}

    if "google_id" not in columns:
        op.add_column(
            "users", sa.Column("google_id", sa.String(length=255), nullable=True)
        )
    if "avatar_url" not in columns:
        op.add_column(
            "users", sa.Column("avatar_url", sa.String(length=2048), nullable=True)
        )
    if "auth_provider" not in columns:
        op.add_column(
            "users",
            sa.Column(
                "auth_provider",
                sa.String(length=20),
                server_default="local",
                nullable=False,
            ),
        )
    if "last_login_at" not in columns:
        op.add_column(
            "users",
            sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True),
        )

    if not columns.get("hashed_password", {}).get("nullable", True):
        op.alter_column(
            "users",
            "hashed_password",
            existing_type=sa.String(length=255),
            nullable=True,
        )

    inspector = inspect(conn)
    index_names = _index_names(inspector, "users")
    if "ix_users_google_id" not in index_names:
        op.create_index(
            "ix_users_google_id", "users", ["google_id"], unique=True
        )

    if "ix_users_email_lower" not in index_names:
        duplicates = conn.execute(
            text(
                "SELECT lower(email) AS normalized_email, count(*) AS total "
                "FROM users GROUP BY lower(email) HAVING count(*) > 1 LIMIT 1"
            )
        ).first()
        if duplicates:
            raise RuntimeError(
                "Cannot create case-insensitive email index: duplicate "
                f"emails exist for {duplicates[0]!r}"
            )
        op.create_index(
            "ix_users_email_lower",
            "users",
            [sa.text("lower(email)")],
            unique=True,
        )

    if "auth_sessions" not in tables:
        op.create_table(
            "auth_sessions",
            sa.Column("id", sa.String(length=64), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column(
                "refresh_token_hash", sa.String(length=64), nullable=False
            ),
            sa.Column(
                "expires_at", sa.DateTime(timezone=True), nullable=False
            ),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                server_default=sa.text("now()"),
                nullable=False,
            ),
            sa.Column(
                "last_used_at", sa.DateTime(timezone=True), nullable=True
            ),
            sa.Column(
                "revoked_at", sa.DateTime(timezone=True), nullable=True
            ),
            sa.ForeignKeyConstraint(
                ["user_id"], ["users.id"], ondelete="CASCADE"
            ),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            "ix_auth_sessions_user_id",
            "auth_sessions",
            ["user_id"],
            unique=False,
        )
        op.create_index(
            "ix_auth_sessions_refresh_token_hash",
            "auth_sessions",
            ["refresh_token_hash"],
            unique=True,
        )
        op.create_index(
            "ix_auth_sessions_expires_at",
            "auth_sessions",
            ["expires_at"],
            unique=False,
        )


def downgrade() -> None:
    conn = op.get_bind()
    inspector = inspect(conn)
    tables = inspector.get_table_names()

    if "auth_sessions" in tables:
        op.drop_table("auth_sessions")

    if "users" not in tables:
        return

    index_names = _index_names(inspector, "users")
    if "ix_users_email_lower" in index_names:
        op.drop_index("ix_users_email_lower", table_name="users")
    if "ix_users_google_id" in index_names:
        op.drop_index("ix_users_google_id", table_name="users")

    columns = {col["name"]: col for col in inspector.get_columns("users")}
    if "last_login_at" in columns:
        op.drop_column("users", "last_login_at")
    if "auth_provider" in columns:
        op.drop_column("users", "auth_provider")
    if "avatar_url" in columns:
        op.drop_column("users", "avatar_url")
    if "google_id" in columns:
        op.drop_column("users", "google_id")

    null_passwords = conn.execute(
        text("SELECT count(*) FROM users WHERE hashed_password IS NULL")
    ).scalar()
    if null_passwords:
        raise RuntimeError(
            "Cannot restore hashed_password NOT NULL while Google-only "
            "accounts exist"
        )
    op.alter_column(
        "users",
        "hashed_password",
        existing_type=sa.String(length=255),
        nullable=False,
    )
