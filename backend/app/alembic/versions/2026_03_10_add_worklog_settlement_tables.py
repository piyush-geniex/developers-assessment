"""Add worklog settlement tables

Revision ID: a1b2c3d4e5f6
Revises: 1a31ce608336
Create Date: 2026-03-10 21:30:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "a1b2c3d4e5f6"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade():
    op.execute('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"')
    op.create_table(
        "worklog",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("task_name", sa.String(255), nullable=False),
        sa.Column("hourly_rate", sa.Float(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_worklog_user_id"), "worklog", ["user_id"])

    op.create_table(
        "worklog_segment",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("hours", sa.Float(), nullable=False),
        sa.Column("recorded_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("is_voided", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_worklog_segment_worklog_id"), "worklog_segment", ["worklog_id"]
    )
    op.create_index(
        op.f("ix_worklog_segment_recorded_at"), "worklog_segment", ["recorded_at"]
    )

    op.create_table(
        "worklog_adjustment",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount_delta", sa.Float(), nullable=False),
        sa.Column("reason", sa.String(512), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_worklog_adjustment_worklog_id"),
        "worklog_adjustment",
        ["worklog_id"],
    )
    op.create_index(
        op.f("ix_worklog_adjustment_created_at"),
        "worklog_adjustment",
        ["created_at"],
    )

    op.create_table(
        "remittance",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("period_start", sa.Date(), nullable=False),
        sa.Column("period_end", sa.Date(), nullable=False),
        sa.Column("total_amount", sa.Float(), nullable=False),
        sa.Column("status", sa.String(32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_remittance_user_id"), "remittance", ["user_id"])
    op.create_index(op.f("ix_remittance_period_start"), "remittance", ["period_start"])
    op.create_index(op.f("ix_remittance_period_end"), "remittance", ["period_end"])
    op.create_index(op.f("ix_remittance_status"), "remittance", ["status"])
    op.create_index(op.f("ix_remittance_created_at"), "remittance", ["created_at"])

    op.create_table(
        "remittance_worklog",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("remittance_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount_included", sa.Float(), nullable=False),
        sa.ForeignKeyConstraint(["remittance_id"], ["remittance.id"]),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_remittance_worklog_remittance_id"),
        "remittance_worklog",
        ["remittance_id"],
    )
    op.create_index(
        op.f("ix_remittance_worklog_worklog_id"),
        "remittance_worklog",
        ["worklog_id"],
    )


def downgrade():
    op.drop_table("remittance_worklog")
    op.drop_table("remittance")
    op.drop_table("worklog_adjustment")
    op.drop_table("worklog_segment")
    op.drop_table("worklog")
