
import secrets
from decimal import Decimal

from app.core.config import settings

from app.services.payments.provider import (
    PaymentInitialization,
    PaymentProvider,
    PaymentRequest,
    PaymentVerification,
)


class MockPaymentProvider(PaymentProvider):
    """Development-only provider for testing payment workflows."""

    def __init__(self):
        if settings.environment == "production":
            raise RuntimeError(
                "Mock payment provider cannot be used in production."
            )

        self.payments: dict[str, PaymentVerification] = {}

    def initialize_payment(
        self,
        payment: PaymentRequest,
    ) -> PaymentInitialization:
        reference = f"MOCK-{secrets.token_hex(12).upper()}"

        self.payments[reference] = PaymentVerification(
            provider_reference=reference,
            amount=payment.amount,
            currency=payment.currency,
            status="pending",
        )

        return PaymentInitialization(
            provider_reference=reference,
            checkout_url=None,
        )

    def verify_payment(
        self,
        provider_reference: str,
    ) -> PaymentVerification:
        payment = self.payments.get(provider_reference)

        if payment is None:
            raise ValueError("Payment reference not found.")

        return payment

    def simulate_success(
        self,
        provider_reference: str,
    ) -> PaymentVerification:
        """Simulate successful payment in development or testing."""
        payment = self.verify_payment(provider_reference)

        successful_payment = PaymentVerification(
            provider_reference=payment.provider_reference,
            amount=payment.amount,
            currency=payment.currency,
            status="successful",
        )

        self.payments[provider_reference] = successful_payment

        return successful_payment

    
    def simulate_failure(
        self,
        provider_reference: str,
    ) -> PaymentVerification:
        payment = self.verify_payment(provider_reference)

        failed_payment = PaymentVerification(
            provider_reference=payment.provider_reference,
            amount=payment.amount,
            currency=payment.currency,
            status="failed",
        )

        self.payments[provider_reference] = failed_payment

        return failed_payment

