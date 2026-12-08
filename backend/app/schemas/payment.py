
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class PaymentAttemptResponse(BaseModel):
    id: int
    order_id: int
    provider: str
    provider_reference: str
    amount: Decimal
    currency: str
    status: str
    created_at: datetime
    expires_at: datetime
    paid_at: datetime | None

    model_config = ConfigDict(from_attributes=True)
