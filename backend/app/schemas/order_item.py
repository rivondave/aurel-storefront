from decimal import Decimal

from pydantic import BaseModel, Field


class OrderItemCreate(BaseModel):
    variant_id: int = Field(gt=0)
    quantity: int = Field(gt=0, le=10)


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    variant_id: int
    product_name: str
    finish: str
    quantity: int
    unit_price: Decimal
    line_total: Decimal