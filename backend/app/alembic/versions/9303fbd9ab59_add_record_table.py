"""Add record table

Revision ID: 9303fbd9ab59
Revises: d98dd8ec85a3
Create Date: 2026-02-27 00:00:00.000000

"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = "9303fbd9ab59"
down_revision = ("1a31ce608336", "d98dd8ec85a3")
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "record",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("type", sa.String(length=64), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("parent_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column(
            "data",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("now()"),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("now()"),
        ),
        sa.ForeignKeyConstraint(["parent_id"], ["record.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_record_created_at"), "record", ["created_at"], unique=False)
    op.create_index(op.f("ix_record_parent_id"), "record", ["parent_id"], unique=False)
    op.create_index(op.f("ix_record_type"), "record", ["type"], unique=False)
    op.create_index(op.f("ix_record_updated_at"), "record", ["updated_at"], unique=False)
    op.create_index(op.f("ix_record_user_id"), "record", ["user_id"], unique=False)


def downgrade():
    op.drop_index(op.f("ix_record_user_id"), table_name="record")
    op.drop_index(op.f("ix_record_updated_at"), table_name="record")
    op.drop_index(op.f("ix_record_type"), table_name="record")
    op.drop_index(op.f("ix_record_parent_id"), table_name="record")
    op.drop_index(op.f("ix_record_created_at"), table_name="record")
    op.drop_table("record")

