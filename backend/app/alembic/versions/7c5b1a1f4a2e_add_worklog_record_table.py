"""Add worklog record table

Revision ID: 7c5b1a1f4a2e
Revises: 1a31ce608336
Create Date: 2026-02-25 15:30:00.000000

"""
from alembic import op
import sqlalchemy as sa
import sqlmodel.sql.sqltypes


# revision identifiers, used by Alembic.
revision = "7c5b1a1f4a2e"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "worklog_record",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=True),
        sa.Column("type", sa.String(length=32), nullable=False),
        sa.Column("parent_id", sa.Integer(), nullable=True),
        sa.Column("status", sa.String(length=32), nullable=True),
        sa.Column("amount", sa.Float(), nullable=True),
        sa.Column("occurred_on", sa.Date(), nullable=True),
        sa.Column("data", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_worklog_record_created_at"), "worklog_record", ["created_at"], unique=False)
    op.create_index(op.f("ix_worklog_record_occurred_on"), "worklog_record", ["occurred_on"], unique=False)
    op.create_index(op.f("ix_worklog_record_parent_id"), "worklog_record", ["parent_id"], unique=False)
    op.create_index(op.f("ix_worklog_record_status"), "worklog_record", ["status"], unique=False)
    op.create_index(op.f("ix_worklog_record_type"), "worklog_record", ["type"], unique=False)
    op.create_index(op.f("ix_worklog_record_user_id"), "worklog_record", ["user_id"], unique=False)


def downgrade():
    op.drop_index(op.f("ix_worklog_record_user_id"), table_name="worklog_record")
    op.drop_index(op.f("ix_worklog_record_type"), table_name="worklog_record")
    op.drop_index(op.f("ix_worklog_record_status"), table_name="worklog_record")
    op.drop_index(op.f("ix_worklog_record_parent_id"), table_name="worklog_record")
    op.drop_index(op.f("ix_worklog_record_occurred_on"), table_name="worklog_record")
    op.drop_index(op.f("ix_worklog_record_created_at"), table_name="worklog_record")
    op.drop_table("worklog_record")
