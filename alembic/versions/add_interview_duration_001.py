"""Add per-interview duration

Revision ID: add_interview_duration_001
Revises: add_intelligence_report_001
Create Date: 2026-12-13 12:00:00.000000

"""
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy import inspect

# revision identifiers, used by Alembic.
revision: str = "add_interview_duration_001"
down_revision: str | None = "add_intelligence_report_001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    conn = op.get_bind()
    inspector = inspect(conn)
    if "interviews" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("interviews")}
    if "duration_minutes" not in columns:
        op.add_column(
            "interviews",
            sa.Column(
                "duration_minutes",
                sa.Integer(),
                server_default="45",
                nullable=False,
            ),
        )


def downgrade() -> None:
    conn = op.get_bind()
    inspector = inspect(conn)
    if "interviews" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("interviews")}
    if "duration_minutes" in columns:
        op.drop_column("interviews", "duration_minutes")
