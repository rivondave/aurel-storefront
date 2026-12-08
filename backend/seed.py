from decimal import Decimal

from app.database import SessionLocal
from app.models import Product, ProductVariant


def seed_products():
    with SessionLocal.begin() as db:
        product = (
            db.query(Product)
            .filter(Product.slug == "aurel-one")
            .first()
        )

        if product is None:
            product = Product(
                name="AUREL ONE",
                slug="aurel-one",
                description=(
                    "Premium wireless headphones engineered "
                    "for exceptional sound and everyday comfort."
                ),
                price=Decimal("249.00"),
                is_active=True,
            )

            db.add(product)
            db.flush()

        finishes = [
            {"finish": "Midnight", "sku": "AUR-ONE-MID"},
            {"finish": "Silver", "sku": "AUR-ONE-SLV"},
            {"finish": "Sand", "sku": "AUR-ONE-SND"},
        ]

        for item in finishes:
            existing_variant = (
                db.query(ProductVariant)
                .filter(ProductVariant.sku == item["sku"])
                .first()
            )

            if existing_variant is None:
                db.add(
                    ProductVariant(
                        product_id=product.id,
                        finish=item["finish"],
                        sku=item["sku"],
                        stock_quantity=10,
                        is_active=True,
                    )
                )

    print("AUREL product data seeded successfully.")


if __name__ == "__main__":
    seed_products()