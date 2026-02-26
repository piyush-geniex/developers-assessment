"""Add worklog, time_entry, remittance, remittance_worklog tables

Revision ID: 20250227worklog
Revises: 1a31ce608336
Create Date: 2025-02-27

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20250227worklog"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade():
    op.execute('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"')
    op.create_table(
        "remittance",
        sa.Column("id", postgresql.UUID(as_uuid=True), server_default=sa.text("uuid_generate_v4()"), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount", sa.Float(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("period_from", sa.Date(), nullable=False),
        sa.Column("period_to", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_remittance_created_at"), "remittance", ["created_at"], unique=False)
    op.create_index(op.f("ix_remittance_period_from"), "remittance", ["period_from"], unique=False)
    op.create_index(op.f("ix_remittance_period_to"), "remittance", ["period_to"], unique=False)
    op.create_index(op.f("ix_remittance_status"), "remittance", ["status"], unique=False)
    op.create_index(op.f("ix_remittance_user_id"), "remittance", ["user_id"], unique=False)

    op.create_table(
        "worklog",
        sa.Column("id", postgresql.UUID(as_uuid=True), server_default=sa.text("uuid_generate_v4()"), nullable=False),
        sa.Column("task_name", sa.String(length=255), nullable=False),
        sa.Column("owner_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.Column("remittance_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.ForeignKeyConstraint(["owner_id"], ["user.id"]),
        sa.ForeignKeyConstraint(["remittance_id"], ["remittance.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_worklog_created_at"), "worklog", ["created_at"], unique=False)
    op.create_index(op.f("ix_worklog_owner_id"), "worklog", ["owner_id"], unique=False)
    op.create_index(op.f("ix_worklog_remittance_id"), "worklog", ["remittance_id"], unique=False)
    op.create_index(op.f("ix_worklog_task_name"), "worklog", ["task_name"], unique=False)

    op.create_table(
        "time_entry",
        sa.Column("id", postgresql.UUID(as_uuid=True), server_default=sa.text("uuid_generate_v4()"), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("hours", sa.Float(), nullable=False),
        sa.Column("rate", sa.Float(), nullable=False),
        sa.Column("entry_date", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_time_entry_entry_date"), "time_entry", ["entry_date"], unique=False)
    op.create_index(op.f("ix_time_entry_worklog_id"), "time_entry", ["worklog_id"], unique=False)

    op.create_table(
        "remittance_worklog",
        sa.Column("remittance_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.ForeignKeyConstraint(["remittance_id"], ["remittance.id"]),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("remittance_id", "worklog_id"),
    )


def downgrade():
    op.drop_table("remittance_worklog")
    op.drop_index(op.f("ix_time_entry_worklog_id"), table_name="time_entry")
    op.drop_index(op.f("ix_time_entry_entry_date"), table_name="time_entry")
    op.drop_table("time_entry")
    op.drop_index(op.f("ix_worklog_task_name"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_remittance_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_owner_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_created_at"), table_name="worklog")
    op.drop_table("worklog")
    op.drop_index(op.f("ix_remittance_user_id"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_status"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_period_to"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_period_from"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_created_at"), table_name="remittance")
    op.drop_table("remittance")
