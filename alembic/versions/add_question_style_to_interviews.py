"""Add question_style to interviews

Revision ID: add_question_style_001
Revises: add_job_desc_001
Create Date: 2026-12-12 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'add_question_style_001'
down_revision: Union[str, None] = 'add_job_desc_001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Check if table exists before adding column (idempotent migration)
    from sqlalchemy import inspect
    conn = op.get_bind()
    inspector = inspect(conn)
    tables = inspector.get_table_names()

    if 'interviews' not in tables:
        # Table doesn't exist yet, skip (will be created by Base.metadata.create_all in main.py)
        return

    # Check if column already exists
    columns = [col['name'] for col in inspector.get_columns('interviews')]
    if 'question_style' not in columns:
        op.add_column(
            'interviews',
            sa.Column(
                'question_style',
                sa.String(length=20),
                server_default='mixed',
                nullable=False,
            ),
        )


def downgrade() -> None:
    op.drop_column('interviews', 'question_style')
