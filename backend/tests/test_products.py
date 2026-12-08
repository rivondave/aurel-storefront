
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_get_products_returns_active_products():
    response = client.get("/products/")

    assert response.status_code == 200

    products = response.json()

    assert len(products) >= 1
    assert any(product["slug"] == "aurel-one" for product in products)


def test_get_product_returns_three_finishes():
    response = client.get("/products/aurel-one")

    assert response.status_code == 200

    product = response.json()

    assert product["name"] == "AUREL ONE"

    finishes = {
        variant["finish"]
        for variant in product["variants"]
    }

    assert finishes == {"Midnight", "Silver", "Sand"}


def test_unknown_product_slug_returns_404():
    response = client.get("/products/nonexistent-product")

    assert response.status_code == 404
