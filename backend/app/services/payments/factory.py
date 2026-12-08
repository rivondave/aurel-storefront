
from functools import lru_cache

from app.core.config import settings
from app.services.payments.provider import PaymentProvider
from app.services.payments.mock_provider import MockPaymentProvider


@lru_cache(maxsize=1)
def get_payment_provider() -> PaymentProvider:
    if settings.payment_provider == "mock":
        return MockPaymentProvider()

    if settings.payment_provider == "paystack":
        raise NotImplementedError(
            "Paystack provider has not been implemented yet."
        )

    if settings.payment_provider == "flutterwave":
        raise NotImplementedError(
            "Flutterwave provider has not been implemented yet."
        )

    raise ValueError("Unsupported payment provider.")
