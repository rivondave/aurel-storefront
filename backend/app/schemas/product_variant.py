from pydantic import BaseModel, ConfigDict, Field


class ProductVariantResponse(BaseModel):
    id: int
    product_id: int
    finish: str
    sku: str
    stock_quantity: int = Field(ge=0)
    is_active: bool

    model_config = ConfigDict(from_attributes=True)