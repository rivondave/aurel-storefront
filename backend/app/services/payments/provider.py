
from abc import ABC, abstractmethod
from dataclasses import dataclass
from decimal import Decimal
from typing import Literal


@dataclass
class PaymentRequest:
    reference: str
    amount: Decimal
    currency: str
    customer_email: str


@dataclass
class PaymentInitialization:
    provider_reference: str
    checkout_url: str | None = None


@dataclass
class PaymentVerification:
    provider_reference: str
    amount: Decimal
    currency: str
    status: Literal["pending", "successful", "failed"]


class PaymentProvider(ABC):
    @abstractmethod
    def initialize_payment(
        self,
        payment: PaymentRequest,
    ) -> PaymentInitialization:
        """Start a payment with the provider."""
        raise NotImplementedError

    @abstractmethod
    def verify_payment(
        self,
        provider_reference: str,
    ) -> PaymentVerification:
        """Verify payment directly with the provider."""
        raise NotImplementedError
