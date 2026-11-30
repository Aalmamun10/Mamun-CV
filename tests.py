from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from .models import Category, Product, Order

User = get_user_model()

class StoreApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.category = Category.objects.create(name="Bags")
        self.product = Product.objects.create(category=self.category, name="Classic Tote", description="Leather tote", price=Decimal("2500.00"), stock=5)
        self.user = User.objects.create_user(username="customer", password="StrongPass123", email="customer@example.com")

    def authenticate(self):
        response = self.client.post("/api/auth/token/", {"username": "customer", "password": "StrongPass123"}, format="json")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")

    def test_product_list_is_public(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_customer_can_add_cart_item(self):
        self.authenticate()
        response = self.client.post("/api/cart/", {"product_id": self.product.id, "quantity": 2}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data[0]["quantity"], 2)

    def test_checkout_creates_order_and_reduces_stock(self):
        self.authenticate()
        self.client.post("/api/cart/", {"product_id": self.product.id, "quantity": 2}, format="json")
        response = self.client.post("/api/orders/checkout/", {
            "full_name": "Test Customer", "email": "customer@example.com", "phone": "01700000000",
            "address": "House 1, Road 2", "city": "Dhaka", "payment_method": "cod"
        }, format="json")
        self.assertEqual(response.status_code, 201)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(response.data["total"], "5000.00")

    def test_admin_dashboard_requires_staff(self):
        self.authenticate()
        response = self.client.get("/api/admin/dashboard/")
        self.assertEqual(response.status_code, 403)
