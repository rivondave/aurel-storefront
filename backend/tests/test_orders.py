
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.main import app
from app.database import SessionLocal
from app.models import Order, OrderItem, ProductVariant


client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_test_database():
    """Reset test orders and inventory before every test."""
    db = SessionLocal()

    try:
        db.query(OrderItem).delete()
        db.query(Order).delete()

        variants = db.scalars(select(ProductVariant)).all()

        for variant in variants:
            variant.stock_quantity = 10

        db.commit()
        yield
    finally:
        db.close()


def get_variant_id(sku: str) -> int:
    """Retrieve a variant ID using its SKU."""
    db = SessionLocal()

    try:
        variant = db.query(ProductVariant).filter(
            ProductVariant.sku == sku
        ).first()

        assert variant is not None, f"Variant {sku} was not found."

        return variant.id
    finally:
        db.close()


def valid_order_payload(variant_id: int) -> dict:
    return {
        "customer_name": "Test Customer",
        "customer_email": "test@example.com",
        "customer_phone": "+1234567890",
        "address_line1": "10 Test Street",
        "address_line2": None,
        "city": "London",
        "state": "Greater London",
        "postal_code": "SW1A 1AA",
        "country": "United Kingdom",
        "shipping_method": "standard",
        "items": [
            {
                "variant_id": variant_id,
                "quantity": 1,
            }
        ],
    }


def test_valid_order_is_created():
    variant_id = get_variant_id("AUR-ONE-MID")

    response = client.post(
        "/orders/",
        json=valid_order_payload(variant_id),
    )

    assert response.status_code == 201

    data = response.json()

    assert data["order_number"].startswith("AUR-")
    assert data["subtotal"] == "249.00"
    assert data["shipping_cost"] == "12.00"
    assert data["total"] == "261.00"
    assert data["payment_status"] == "pending"

    assert data["status"] == "pending_payment"
    assert data["reservation_expires_at"] is not None


def test_unknown_variant_is_rejected():
    response = client.post(
        "/orders/",
        json=valid_order_payload(999999),
    )

    assert response.status_code == 404


def test_insufficient_stock_is_rejected():
    variant_id = get_variant_id("AUR-ONE-SLV")

    db = SessionLocal()

    try:
        variant = db.get(ProductVariant, variant_id)
        variant.stock_quantity = 0
        db.commit()
    finally:
        db.close()

    response = client.post(
        "/orders/",
        json=valid_order_payload(variant_id),
    )

    assert response.status_code == 409


def test_invalid_email_is_rejected():
    variant_id = get_variant_id("AUR-ONE-SND")

    payload = valid_order_payload(variant_id)
    payload["customer_email"] = "not-an-email"

    response = client.post("/orders/", json=payload)

    assert response.status_code == 422


def test_duplicate_variants_are_rejected():
    variant_id = get_variant_id("AUR-ONE-MID")

    payload = valid_order_payload(variant_id)
    payload["items"].append({
        "variant_id": variant_id,
        "quantity": 1,
    })

    response = client.post("/orders/", json=payload)

    assert response.status_code == 422



def test_successful_order_deducts_inventory():
    variant_id = get_variant_id("AUR-ONE-MID")

    response = client.post(
        "/orders/",
        json=valid_order_payload(variant_id),
    )

    assert response.status_code == 201

    db = SessionLocal()

    try:
        variant = db.get(ProductVariant, variant_id)

        assert variant.stock_quantity == 9
    finally:
        db.close()



def test_failed_order_does_not_deduct_inventory():
    variant_id = get_variant_id("AUR-ONE-SLV")

    db = SessionLocal()

    try:
        variant = db.get(ProductVariant, variant_id)
        variant.stock_quantity = 2
        db.commit()
    finally:
        db.close()

    payload = valid_order_payload(variant_id)
    payload["items"][0]["quantity"] = 3

    response = client.post("/orders/", json=payload)

    assert response.status_code == 409

    db = SessionLocal()

    try:
        variant = db.get(ProductVariant, variant_id)
        assert variant.stock_quantity == 2
    finally:
        db.close()

