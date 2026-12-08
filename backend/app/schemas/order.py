
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.schemas.order_item import OrderItemCreate, OrderItemResponse
from app.schemas.payment import PaymentAttemptResponse


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=150)
    customer_email: EmailStr
    customer_phone: str = Field(min_length=7, max_length=30)

    address_line1: str = Field(min_length=3, max_length=255)
    address_line2: str | None = Field(default=None, max_length=255)
    city: str = Field(min_length=2, max_length=100)
    state: str = Field(min_length=2, max_length=100)
    postal_code: str = Field(min_length=2, max_length=30)
    country: str = Field(min_length=2, max_length=100)

    shipping_method: Literal["standard", "express"]
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderResponse(BaseModel):
    id: int
    order_number: str

    customer_name: str
    customer_email: EmailStr
    customer_phone: str

    shipping_method: str
    shipping_cost: Decimal
    subtotal: Decimal
    total: Decimal

    status: str
    payment_status: str

    reservation_expires_at: datetime | None
    paid_at: datetime | None
    created_at: datetime
    updated_at: datetime

    items: list[OrderItemResponse]
    payment_attempts: list[PaymentAttemptResponse] = Field(
        default_factory=list
    )

    model_config = ConfigDict(from_attributes=True)
