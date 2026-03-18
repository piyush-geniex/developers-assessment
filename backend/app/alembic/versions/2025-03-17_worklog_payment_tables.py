"""Worklog payment tables (task, worklog, time_entry, payment_batch, payment_batch_worklog)

Revision ID: 20250317wl
Revises: 1a31ce608336
Create Date: 2025-03-17

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20250317wl"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "task",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table(
        "worklog",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("status", sa.String(32), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["task_id"], ["task.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_worklog_task_id"), "worklog", ["task_id"])
    op.create_index(op.f("ix_worklog_user_id"), "worklog", ["user_id"])
    op.create_index(op.f("ix_worklog_status"), "worklog", ["status"])
    op.create_index(op.f("ix_worklog_created_at"), "worklog", ["created_at"])
    op.create_table(
        "time_entry",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("hours", sa.Float(), nullable=False),
        sa.Column("rate", sa.Float(), nullable=False),
        sa.Column("description", sa.String(512), nullable=True),
        sa.Column("logged_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_time_entry_worklog_id"), "time_entry", ["worklog_id"])
    op.create_index(op.f("ix_time_entry_logged_at"), "time_entry", ["logged_at"])
    op.create_table(
        "payment_batch",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("total_amount", sa.Float(), nullable=False),
        sa.Column("status", sa.String(32), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_payment_batch_status"), "payment_batch", ["status"])
    op.create_index(op.f("ix_payment_batch_created_at"), "payment_batch", ["created_at"])
    op.create_table(
        "payment_batch_worklog",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("payment_batch_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.ForeignKeyConstraint(["payment_batch_id"], ["payment_batch.id"]),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_payment_batch_worklog_payment_batch_id"),
        "payment_batch_worklog",
        ["payment_batch_id"],
    )
    op.create_index(
        op.f("ix_payment_batch_worklog_worklog_id"),
        "payment_batch_worklog",
        ["worklog_id"],
    )


def downgrade():
    op.drop_table("payment_batch_worklog")
    op.drop_index(op.f("ix_payment_batch_created_at"), table_name="payment_batch")
    op.drop_index(op.f("ix_payment_batch_status"), table_name="payment_batch")
    op.drop_table("payment_batch")
    op.drop_index(op.f("ix_time_entry_logged_at"), table_name="time_entry")
    op.drop_index(op.f("ix_time_entry_worklog_id"), table_name="time_entry")
    op.drop_table("time_entry")
    op.drop_index(op.f("ix_worklog_created_at"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_status"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_user_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_task_id"), table_name="worklog")
    op.drop_table("worklog")
    op.drop_table("task")
