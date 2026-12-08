
"""add product variant constraints

Revision ID: 275725296285
Revises: a0d57cc80dec
Create Date: 2026-12-08 07:32:59.340794
"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "275725296285"
down_revision: Union[str, Sequence[str], None] = "a0d57cc80dec"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    op.create_unique_constraint(
        "uq_product_variants_product_finish",
        "product_variants",
        ["product_id", "finish"],
    )

    op.create_check_constraint(
        "ck_product_variants_stock_nonnegative",
        "product_variants",
        "stock_quantity >= 0",
    )


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_constraint(
        "ck_product_variants_stock_nonnegative",
        "product_variants",
        type_="check",
    )

    op.drop_constraint(
        "uq_product_variants_product_finish",
        "product_variants",
        type_="unique",
    )
