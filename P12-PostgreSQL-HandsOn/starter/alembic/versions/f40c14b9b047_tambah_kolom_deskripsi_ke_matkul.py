"""tambah kolom deskripsi ke matkul

Revision ID: f40c14b9b047
Revises: b9e41291dab3
Create Date: 2026-12-09 17:50:28.192434

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f40c14b9b047'
down_revision: Union[str, Sequence[str], None] = 'b9e41291dab3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('matkul', sa.Column('deskripsi', sa.Text(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('matkul', 'deskripsi')
