
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database import get_db
from app.schemas import PaymentAttemptResponse
from app.services.payment_service import (
    initialize_payment,
    verify_payment,
)
from app.services.payments.factory import get_payment_provider
from app.services.payments.mock_provider import MockPaymentProvider


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)


@router.post(
    "/orders/{order_id}",
    response_model=PaymentAttemptResponse,
)
def start_payment(
    order_id: int,
    db: Session = Depends(get_db),
):
    return initialize_payment(db, order_id)


@router.post(
    "/{attempt_id}/verify",
    response_model=PaymentAttemptResponse,
)
def check_payment(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    return verify_payment(db, attempt_id)


@router.post(
    "/{attempt_id}/simulate-success",
    response_model=PaymentAttemptResponse,
)
def simulate_payment_success(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    if (
        settings.environment == "production"
        or settings.payment_provider != "mock"
    ):
        raise HTTPException(
            status_code=404,
            detail="Endpoint not available.",
        )

    provider = get_payment_provider()

    if not isinstance(provider, MockPaymentProvider):
        raise HTTPException(
            status_code=404,
            detail="Endpoint not available.",
        )

    # Load the attempt so we can obtain its provider reference.
    from sqlalchemy import select
    from app.models import PaymentAttempt

    attempt = db.execute(
        select(PaymentAttempt).where(
            PaymentAttempt.id == attempt_id
        )
    ).scalar_one_or_none()

    if attempt is None:
        raise HTTPException(
            status_code=404,
            detail="Payment attempt not found.",
        )

    provider.simulate_success(attempt.provider_reference)

    return verify_payment(db, attempt_id)



@router.post(
    "/{attempt_id}/simulate-failure",
    response_model=PaymentAttemptResponse,
)
def simulate_payment_failure(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    if (
        settings.environment == "production"
        or settings.payment_provider != "mock"
    ):
        raise HTTPException(
            status_code=404,
            detail="Endpoint not available.",
        )

    provider = get_payment_provider()

    if not isinstance(provider, MockPaymentProvider):
        raise HTTPException(
            status_code=404,
            detail="Endpoint not available.",
        )

    from sqlalchemy import select
    from app.models import PaymentAttempt

    attempt = db.execute(
        select(PaymentAttempt).where(
            PaymentAttempt.id == attempt_id
        )
    ).scalar_one_or_none()

    if attempt is None:
        raise HTTPException(
            status_code=404,
            detail="Payment attempt not found.",
        )

    provider.simulate_failure(attempt.provider_reference)

    return verify_payment(db, attempt_id)

