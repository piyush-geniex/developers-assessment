"""Add worklog and remittance tables

Revision ID: a1b2c3d4e5f6
Revises: 1a31ce608336
Create Date: 2026-03-03 00:00:00.000000

"""

import sqlalchemy as sa
import sqlmodel.sql.sqltypes
from alembic import op

# revision identifiers, used by Alembic.
revision = "a1b2c3d4e5f6"
down_revision = "1a31ce608336"
branch_labels = None
depends_on = None


def upgrade():
    # Create remittance table first (referenced by worklog)
    op.create_table(
        "remittance",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("total_amount", sa.Float(), nullable=False),
        sa.Column(
            "status", sqlmodel.sql.sqltypes.AutoString(), nullable=False
        ),
        sa.Column("period_start", sa.Date(), nullable=False),
        sa.Column("period_end", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user.id"],
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_remittance_user_id"), "remittance", ["user_id"], unique=False
    )
    op.create_index(
        op.f("ix_remittance_status"), "remittance", ["status"], unique=False
    )
    op.create_index(
        op.f("ix_remittance_created_at"),
        "remittance",
        ["created_at"],
        unique=False,
    )

    # Create worklog table
    op.create_table(
        "worklog",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column(
            "task", sqlmodel.sql.sqltypes.AutoString(length=255), nullable=False
        ),
        sa.Column("hours", sa.Float(), nullable=False),
        sa.Column("rate_per_hour", sa.Float(), nullable=False),
        sa.Column("adjustment", sa.Float(), nullable=False),
        sa.Column("remittance_id", sa.Uuid(), nullable=True),
        sa.Column(
            "status", sqlmodel.sql.sqltypes.AutoString(), nullable=False
        ),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user.id"],
        ),
        sa.ForeignKeyConstraint(
            ["remittance_id"],
            ["remittance.id"],
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_worklog_user_id"), "worklog", ["user_id"], unique=False
    )
    op.create_index(
        op.f("ix_worklog_remittance_id"),
        "worklog",
        ["remittance_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_worklog_status"), "worklog", ["status"], unique=False
    )
    op.create_index(
        op.f("ix_worklog_created_at"), "worklog", ["created_at"], unique=False
    )


def downgrade():
    op.drop_index(op.f("ix_worklog_created_at"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_status"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_remittance_id"), table_name="worklog")
    op.drop_index(op.f("ix_worklog_user_id"), table_name="worklog")
    op.drop_table("worklog")
    op.drop_index(op.f("ix_remittance_created_at"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_status"), table_name="remittance")
    op.drop_index(op.f("ix_remittance_user_id"), table_name="remittance")
    op.drop_table("remittance")
