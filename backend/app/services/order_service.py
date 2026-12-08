import secrets
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.orm import Session



from app.models import Order, OrderItem, ProductVariant
from app.schemas import OrderCreate

from datetime import datetime, timedelta, timezone


SHIPPING_COSTS = {
    "standard": Decimal("12.00"),
    "express": Decimal("25.00"),
}


def create_order(db: Session, order_data: OrderCreate) -> Order:
    try:
        order_items = []
        locked_variants = []
        subtotal = Decimal("0.00")

        # Reject duplicate variants in a single order.
        variant_ids = [item.variant_id for item in order_data.items]

        if len(variant_ids) != len(set(variant_ids)):
            raise HTTPException(
                status_code=422,
                detail="Each product finish can only appear once in an order.",
            )

        for requested_item in order_data.items:
            variant = db.execute(
                select(ProductVariant)
                .where(
                    ProductVariant.id == requested_item.variant_id,
                    ProductVariant.is_active.is_(True),
                )
                .with_for_update()
            ).scalar_one_or_none()

            if variant is None:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product variant {requested_item.variant_id} not found.",
                )

            if variant.stock_quantity < requested_item.quantity:
                raise HTTPException(
                    status_code=409,
                    detail=f"Insufficient stock for {variant.finish}.",
                )

            if not variant.product.is_active:
                raise HTTPException(
                    status_code=409,
                    detail=f"{variant.finish} is currently unavailable.",
                )

            locked_variants.append((variant, requested_item.quantity))

            unit_price = Decimal(str(variant.product.price))
            line_total = unit_price * requested_item.quantity

            subtotal += line_total

            order_items.append({
                "product_id": variant.product_id,
                "variant_id": variant.id,
                "product_name": variant.product.name,
                "finish": variant.finish,
                "quantity": requested_item.quantity,
                "unit_price": unit_price,
                "line_total": line_total,
            })

        shipping_cost = SHIPPING_COSTS[order_data.shipping_method]
        total = subtotal + shipping_cost

        now = datetime.now(timezone.utc)

        order = Order(
            order_number=f"AUR-{secrets.token_hex(5).upper()}",
            customer_name=order_data.customer_name,
            customer_email=str(order_data.customer_email),
            customer_phone=order_data.customer_phone,
            address_line1=order_data.address_line1,
            address_line2=order_data.address_line2,
            city=order_data.city,
            state=order_data.state,
            postal_code=order_data.postal_code,
            country=order_data.country,
            shipping_method=order_data.shipping_method,
            shipping_cost=shipping_cost,
            subtotal=subtotal,
            total=total,
            status="pending_payment",
            payment_status="pending",
            reservation_expires_at=now + timedelta(minutes=15),
        )

        for item_data in order_items:
            order.items.append(OrderItem(**item_data))

        db.add(order)

        # Update inventory using the variants already locked.
        for variant, quantity in locked_variants:
            variant.stock_quantity -= quantity

        db.commit()

        return db.execute(
            select(Order)
            .options(
                selectinload(Order.items),
                selectinload(Order.payment_attempts),
            )
            .where(Order.id == order.id)
        ).scalar_one()

    except Exception:
        db.rollback()
        raise
