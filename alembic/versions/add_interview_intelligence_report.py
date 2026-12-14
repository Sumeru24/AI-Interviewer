"""Add Intelligence Report storage to interviews

Revision ID: add_intelligence_report_001
Revises: add_google_auth_001
Create Date: 2026-12-13 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "add_intelligence_report_001"
down_revision: Union[str, None] = "add_google_auth_001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    from sqlalchemy import inspect

    conn = op.get_bind()
    inspector = inspect(conn)
    if "interviews" not in inspector.get_table_names():
        return

    columns = {col["name"] for col in inspector.get_columns("interviews")}
    if "intelligence_report" not in columns:
        op.add_column(
            "interviews", sa.Column("intelligence_report", sa.JSON(), nullable=True)
        )
    if "report_status" not in columns:
        op.add_column(
            "interviews",
            sa.Column(
                "report_status",
                sa.String(length=32),
                server_default="not_generated",
                nullable=False,
            ),
        )
    if "report_started_at" not in columns:
        op.add_column(
            "interviews",
            sa.Column("report_started_at", sa.DateTime(timezone=True), nullable=True),
        )
    if "report_generated_at" not in columns:
        op.add_column(
            "interviews",
            sa.Column("report_generated_at", sa.DateTime(timezone=True), nullable=True),
        )
    if "report_error" not in columns:
        op.add_column(
            "interviews", sa.Column("report_error", sa.Text(), nullable=True)
        )


def downgrade() -> None:
    op.drop_column("interviews", "report_error")
    op.drop_column("interviews", "report_generated_at")
    op.drop_column("interviews", "report_started_at")
    op.drop_column("interviews", "report_status")
    op.drop_column("interviews", "intelligence_report")
