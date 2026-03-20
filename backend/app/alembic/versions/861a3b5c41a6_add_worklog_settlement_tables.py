"""Add worklog settlement tables

Revision ID: 861a3b5c41a6
Revises: 1a31ce608336
Create Date: 2026-03-05 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = "861a3b5c41a6"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "worklog",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("usr_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("ttl_hrs", sa.Float(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["usr_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_worklog_created_at"), "worklog", ["created_at"], unique=False)
    op.create_index(op.f("ix_worklog_usr_id"), "worklog", ["usr_id"], unique=False)

    op.create_table(
        "remittance",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("usr_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("ttl_amt", sa.Float(), nullable=False),
        sa.Column("sts", sa.String(length=50), nullable=False),
        sa.Column("prd_start", sa.DateTime(), nullable=False),
        sa.Column("prd_end", sa.DateTime(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("paid_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["usr_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_remittance_prd_end"), "remittance", ["prd_end"], unique=False)
    op.create_index(op.f("ix_remittance_prd_start"), "remittance", ["prd_start"], unique=False)
    op.create_index(op.f("ix_remittance_sts"), "remittance", ["sts"], unique=False)
    op.create_index(op.f("ix_remittance_usr_id"), "remittance", ["usr_id"], unique=False)

    op.create_table(
        "adjustment",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("wl_id", sa.Integer(), nullable=False),
        sa.Column("amt", sa.Float(), nullable=False),
        sa.Column("rsn", sa.String(length=500), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["wl_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_adjustment_created_at"), "adjustment", ["created_at"], unique=False)
    op.create_index(op.f("ix_adjustment_wl_id"), "adjustment", ["wl_id"], unique=False)

    op.create_table(
        "time_segment",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("wl_id", sa.Integer(), nullable=False),
        sa.Column("hrs", sa.Float(), nullable=False),
        sa.Column("rt", sa.Float(), nullable=False, server_default="50"),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("rmvd", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.ForeignKeyConstraint(["wl_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_time_segment_created_at"), "time_segment", ["created_at"], unique=False)
    op.create_index(op.f("ix_time_segment_rmvd"), "time_segment", ["rmvd"], unique=False)
    op.create_index(op.f("ix_time_segment_wl_id"), "time_segment", ["wl_id"], unique=False)

    op.create_table(
        "remittance_worklog",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("rmt_id", sa.Integer(), nullable=False),
        sa.Column("wl_id", sa.Integer(), nullable=False),
        sa.Column("amt", sa.Float(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["rmt_id"], ["remittance.id"]),
        sa.ForeignKeyConstraint(["wl_id"], ["worklog.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_remittance_worklog_rmt_id"), "remittance_worklog", ["rmt_id"], unique=False)
    op.create_index(op.f("ix_remittance_worklog_wl_id"), "remittance_worklog", ["wl_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_remittance_worklog_wl_id"), table_name="remittance_worklog")
    op.drop_index(op.f("ix_remittance_worklog_rmt_id"), table_name="remittance_worklog")
    op.drop_table("remittance_worklog")

    op.drop_index(op.f("ix_time_segment_wl_id"), table_name="time_segment")
    op.drop_index(op.f("ix_time_segment_rmvd"), table_name="time_segment")
    op.drop_index(op.f("ix_time_segment_created_at"), table_name="time_segment")
    op.drop_table("time_segment")

    op.drop_index(op.f("ix_adjustment_wl_id"), table_name="adjustment")
    op.drop_index(op.f("ix_adjustment_created_at"), table_name="adjustment")
    op.drop_table("adjustment")

    op.drop_index(op.f("ix_remittance_usr_id"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_sts"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_prd_start"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_prd_end"), table_name="remittance")
    op.drop_table("remittance")

    op.drop_index(op.f("ix_worklog_usr_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_created_at"), table_name="worklog")
    op.drop_table("worklog")
