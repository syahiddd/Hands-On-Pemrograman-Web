"""buat tabel matkul

Revision ID: b9e41291dab3
Revises: 
Create Date: 2026-12-09 17:49:56.122576

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b9e41291dab3'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("kode", sa.String(length=12), nullable=False, unique=True),
        sa.Column("nama", sa.Text(), nullable=False),
        sa.Column("sks", sa.Integer(), nullable=False),
        sa.CheckConstraint("sks BETWEEN 1 AND 6", name="matkul_sks_check"),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table("matkul")

