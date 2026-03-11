"""Add worklog settlement tables

Revision ID: a1b2c3d4e5f6
Revises: 1a31ce608336
Create Date: 2025-03-10

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "a1b2c3d4e5f6"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "remittance",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount", sa.Float(), nullable=False),
        sa.Column("period_start", sa.Date(), nullable=False),
        sa.Column("period_end", sa.Date(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_remittance_user_id"), "remittance", ["user_id"])
    op.create_index(op.f("ix_remittance_period_start"), "remittance", ["period_start"])
    op.create_index(op.f("ix_remittance_period_end"), "remittance", ["period_end"])
    op.create_index(op.f("ix_remittance_status"), "remittance", ["status"])

    op.create_table(
        "worklog",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("item_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("remittance_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["item_id"], ["item.id"]),
        sa.ForeignKeyConstraint(["remittance_id"], ["remittance.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_worklog_user_id"), "worklog", ["user_id"])
    op.create_index(op.f("ix_worklog_item_id"), "worklog", ["item_id"])
    op.create_index(op.f("ix_worklog_remittance_id"), "worklog", ["remittance_id"])

    op.create_table(
        "time_segment",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("duration_minutes", sa.Float(), nullable=False),
        sa.Column("rate_per_hour", sa.Float(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_time_segment_worklog_id"), "time_segment", ["worklog_id"])
    op.create_index(op.f("ix_time_segment_status"), "time_segment", ["status"])

    op.create_table(
        "adjustment",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("worklog_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("amount", sa.Float(), nullable=False),
        sa.Column("reason", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["worklog_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_adjustment_worklog_id"), "adjustment", ["worklog_id"])


def downgrade():
    op.drop_index(op.f("ix_adjustment_worklog_id"), table_name="adjustment")
    op.drop_table("adjustment")
    op.drop_index(op.f("ix_time_segment_status"), table_name="time_segment")
    op.drop_index(op.f("ix_time_segment_worklog_id"), table_name="time_segment")
    op.drop_table("time_segment")
    op.drop_index(op.f("ix_worklog_remittance_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_item_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_user_id"), table_name="worklog")
    op.drop_table("worklog")
    op.drop_index(op.f("ix_remittance_status"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_period_end"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_period_start"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_user_id"), table_name="remittance")
    op.drop_table("remittance")
