
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.services.payments.factory import get_payment_provider
from app.services.payments.provider import PaymentRequest



from app.models import Order, OrderItem, PaymentAttempt, ProductVariant


def initialize_payment(
    db: Session,
    order_id: int,
) -> PaymentAttempt:
    try:
        order = db.execute(
            select(Order)
            .where(Order.id == order_id)
            .with_for_update()
        ).scalar_one_or_none()

        if order is None:
            raise HTTPException(
                status_code=404,
                detail="Order not found.",
            )

        if order.status != "pending_payment":
            raise HTTPException(
                status_code=409,
                detail="This order is not awaiting payment.",
            )

        now = datetime.now(timezone.utc)

        if (
            order.reservation_expires_at is None
            or order.reservation_expires_at <= now
        ):
            raise HTTPException(
                status_code=409,
                detail="The payment reservation has expired.",
            )

        # Reuse an existing pending attempt if it is still valid.
        existing_attempt = db.execute(
            select(PaymentAttempt)
            .where(
                PaymentAttempt.order_id == order.id,
                PaymentAttempt.status == "pending",
                PaymentAttempt.expires_at > now,
            )
            .order_by(PaymentAttempt.created_at.desc())
            .limit(1)
        ).scalar_one_or_none()

        if existing_attempt is not None:
            return existing_attempt

        provider = get_payment_provider()

        payment_request = PaymentRequest(
            reference=order.order_number,
            amount=order.total,
            currency="USD",
            customer_email=order.customer_email,
        )

        initialization = provider.initialize_payment(payment_request)

        attempt = PaymentAttempt(
            order_id=order.id,
            provider=settings.payment_provider,
            provider_reference=initialization.provider_reference,
            amount=order.total,
            currency="USD",
            status="pending",
            expires_at=order.reservation_expires_at,
        )

        db.add(attempt)
        db.commit()
        db.refresh(attempt)

        return attempt

    except Exception:
        db.rollback()
        raise


def verify_payment(
    db: Session,
    attempt_id: int,
) -> PaymentAttempt:
    try:
        attempt = db.execute(
            select(PaymentAttempt)
            .where(PaymentAttempt.id == attempt_id)
            .with_for_update()
        ).scalar_one_or_none()

        if attempt is None:
            raise HTTPException(
                status_code=404,
                detail="Payment attempt not found.",
            )

        # Make repeated successful verification requests idempotent.
        if attempt.status == "successful":
            return attempt

        if attempt.status != "pending":
            raise HTTPException(
                status_code=409,
                detail="This payment attempt cannot be verified.",
            )

        provider = get_payment_provider()

        verification = provider.verify_payment(
            attempt.provider_reference
        )

        # Never trust a successful response without matching its details.
        if (
            verification.provider_reference
            != attempt.provider_reference
            or verification.amount != attempt.amount
            or verification.currency != attempt.currency
        ):
            raise HTTPException(
                status_code=400,
                detail="Payment verification details do not match.",
            )

        if verification.status == "pending":
            return attempt

        if verification.status == "failed":
            attempt.status = "failed"
            db.commit()
            db.refresh(attempt)
            return attempt

        order = db.execute(
            select(Order)
            .where(Order.id == attempt.order_id)
            .with_for_update()
        ).scalar_one()

        now = datetime.now(timezone.utc)

        # A late successful payment must never fulfil an expired order.
        if (
            order.status != "pending_payment"
            or order.reservation_expires_at is None
            or order.reservation_expires_at <= now
        ):
            attempt.status = "late_success"
            db.commit()

            raise HTTPException(
                status_code=409,
                detail=(
                    "Payment succeeded after the order reservation "
                    "expired. Manual review or refund is required."
                ),
            )

        attempt.status = "successful"
        attempt.paid_at = now

        order.payment_status = "paid"
        order.status = "confirmed"
        order.paid_at = now

        db.commit()
        db.refresh(attempt)

        return attempt

    except Exception:
        db.rollback()
        raise


def expire_pending_orders(db: Session) -> int:
    try:
        now = datetime.now(timezone.utc)

        expired_orders = db.execute(
            select(Order)
            .options(selectinload(Order.items))
            .where(
                Order.status == "pending_payment",
                Order.reservation_expires_at <= now,
            )
            .with_for_update(skip_locked=True)
            .limit(100)
        ).scalars().all()

        for order in expired_orders:
            # Restore each reserved item's stock.
            for item in order.items:
                variant = db.execute(
                    select(ProductVariant)
                    .where(ProductVariant.id == item.variant_id)
                    .with_for_update()
                ).scalar_one_or_none()

                if variant is not None:
                    variant.stock_quantity += item.quantity

            # Expire all pending payment attempts.
            for attempt in order.payment_attempts:
                if attempt.status == "pending":
                    attempt.status = "expired"

            order.status = "expired"
            order.payment_status = "expired"

        db.commit()

        return len(expired_orders)

    except Exception:
        db.rollback()
        raise
