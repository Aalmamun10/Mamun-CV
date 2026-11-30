from decimal import Decimal
from django.contrib.auth import get_user_model, password_validation
from django.db import transaction
from rest_framework import serializers
from .models import Category, Product, CartItem, WishlistItem, Order, OrderItem, SupportMessage

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "first_name", "last_name")
    def validate_password(self, value):
        password_validation.validate_password(value)
        return value
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class CategorySerializer(serializers.ModelSerializer):
    class Meta: model = Category; fields = "__all__"

class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    image_url = serializers.SerializerMethodField()
    class Meta:
        model = Product
        fields = ("id", "name", "slug", "category", "category_name", "description", "price",
                  "compare_at_price", "image", "image_url", "stock", "created_at")
        read_only_fields = ("slug", "created_at")
    def get_image_url(self, obj):
        request = self.context.get("request")
        if obj.image:
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return ""

class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True), source="product", write_only=True)
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    class Meta:
        model = CartItem
        fields = ("id", "product", "product_id", "quantity", "line_total")
    def validate_quantity(self, value):
        if value < 1: raise serializers.ValidationError("Quantity must be at least 1.")
        return value
    def validate(self, attrs):
        product = attrs.get("product", getattr(self.instance, "product", None))
        quantity = attrs.get("quantity", getattr(self.instance, "quantity", 1))
        if product and quantity > product.stock:
            raise serializers.ValidationError({"quantity": "Requested quantity exceeds available stock."})
        return attrs

class WishlistSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_active=True), source="product", write_only=True)
    class Meta: model = WishlistItem; fields = ("id", "product", "product_id", "created_at")

class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    class Meta:
        model = OrderItem
        fields = ("id", "product_name", "unit_price", "quantity", "line_total")

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    class Meta:
        model = Order
        fields = ("id", "full_name", "email", "phone", "address", "city", "postal_code",
                  "payment_method", "status", "subtotal", "shipping_fee", "total", "items", "created_at")
        read_only_fields = ("status", "subtotal", "shipping_fee", "total", "created_at")

class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30)
    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20, required=False, allow_blank=True)
    payment_method = serializers.ChoiceField(choices=["cod"])
    def validate(self, attrs):
        if not self.context["request"].user.cart_items.exists():
            raise serializers.ValidationError("Your cart is empty.")
        return attrs
    @transaction.atomic
    def create(self, validated_data):
        user = self.context["request"].user
        cart = list(user.cart_items.select_related("product").select_for_update())
        locked_products = {
            product.id: product
            for product in Product.objects.select_for_update().filter(id__in=[item.product_id for item in cart])
        }
        subtotal = sum((locked_products[item.product_id].price * item.quantity for item in cart), start=Decimal("0.00"))
        shipping = Decimal("80.00") if subtotal < Decimal("5000.00") else Decimal("0.00")
        order = Order.objects.create(user=user, subtotal=subtotal, shipping_fee=shipping,
                                     total=subtotal + shipping, **validated_data)
        for item in cart:
            product = locked_products[item.product_id]
            if product.stock < item.quantity:
                raise serializers.ValidationError(f"Insufficient stock for {product.name}.")
            OrderItem.objects.create(order=order, product=product, product_name=product.name,
                                     unit_price=product.price, quantity=item.quantity)
            product.stock -= item.quantity
            product.save(update_fields=["stock"])
        user.cart_items.all().delete()
        return order

class SupportMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportMessage
        fields = ("id", "subject", "message", "reply", "is_resolved", "created_at")
        read_only_fields = ("id", "created_at")

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if not request or not request.user.is_staff:
            fields["reply"].read_only = True
            fields["is_resolved"].read_only = True
        else:
            fields["subject"].read_only = True
            fields["message"].read_only = True
        return fields
