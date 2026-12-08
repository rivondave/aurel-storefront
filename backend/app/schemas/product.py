from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.product_variant import ProductVariantResponse


class ProductBase(BaseModel):
    name: str
    slug: str
    description: str
    price: Decimal = Field(gt=0)


class ProductResponse(ProductBase):
    id: int
    is_active: bool
    variants: list[ProductVariantResponse] = []

    model_config = ConfigDict(from_attributes=True)