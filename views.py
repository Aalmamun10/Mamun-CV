from decimal import Decimal, InvalidOperation
from django.db.models import Q, Sum, Case, When, Value, IntegerField
from django.contrib.auth import get_user_model
from rest_framework import generics, viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from .models import Category, Product, CartItem, WishlistItem, Order, OrderItem, SupportMessage
from .serializers import (RegisterSerializer, CategorySerializer, ProductSerializer,
    CartItemSerializer, WishlistSerializer, OrderSerializer, CheckoutSerializer, SupportMessageSerializer)
from .permissions import ReadOnlyOrAdmin

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer
    permission_classes = [ReadOnlyOrAdmin]

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = "slug"
    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).select_related("category")
        params = self.request.query_params
        if params.get("category"): qs = qs.filter(category__slug=params["category"])
        if params.get("search"): qs = qs.filter(Q(name__icontains=params["search"]) | Q(description__icontains=params["search"]))
        try:
            if params.get("min_price"):
                minimum = Decimal(params["min_price"])
                if not minimum.is_finite() or minimum < 0:
                    raise InvalidOperation
                qs = qs.filter(price__gte=minimum)
            if params.get("max_price"):
                maximum = Decimal(params["max_price"])
                if not maximum.is_finite() or maximum < 0:
                    raise InvalidOperation
                qs = qs.filter(price__lte=maximum)
        except InvalidOperation:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"price": "Price filters must be valid numbers."})
        ordering = params.get("ordering", "relevance" if params.get("search") else "-created_at")
        if ordering == "relevance" and not params.get("search"):
            return qs.order_by("-created_at")
        if ordering == "relevance" and params.get("search"):
            term = params["search"]
            return qs.annotate(search_rank=Case(
                When(name__iexact=term, then=Value(0)),
                When(name__istartswith=term, then=Value(1)),
                When(name__icontains=term, then=Value(2)),
                default=Value(3), output_field=IntegerField()
            )).order_by("search_rank", "-created_at")
        allowed = {"price", "-price", "created_at", "-created_at", "name", "-name"}
        if ordering in allowed:
            qs = qs.order_by(ordering)
        return qs

class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self): return CartItem.objects.filter(user=self.request.user).select_related("product", "product__category")
    def perform_create(self, serializer):
        product = serializer.validated_data["product"]
        item, created = CartItem.objects.get_or_create(user=self.request.user, product=product, defaults={"quantity": serializer.validated_data.get("quantity", 1)})
        if not created:
            item.quantity += serializer.validated_data.get("quantity", 1)
            if item.quantity > product.stock:
                from rest_framework.exceptions import ValidationError
                raise ValidationError({"quantity": "Requested quantity exceeds available stock."})
            item.save(update_fields=["quantity"])
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data); serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(self.get_serializer(self.get_queryset(), many=True).data, status=status.HTTP_201_CREATED)

class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self): return WishlistItem.objects.filter(user=self.request.user).select_related("product", "product__category")

class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        qs = Order.objects.prefetch_related("items").order_by("-created_at")
        return qs if self.request.user.is_staff else qs.filter(user=self.request.user)
    @action(detail=False, methods=["post"], url_path="checkout")
    def checkout(self, request):
        serializer = CheckoutSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

class SupportViewSet(viewsets.ModelViewSet):
    serializer_class = SupportMessageSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        qs = SupportMessage.objects.select_related("user").order_by("-created_at")
        return qs if self.request.user.is_staff else qs.filter(user=self.request.user)
    def get_permissions(self):
        if self.action in {"update", "partial_update", "destroy"}:
            return [IsAdminUser()]
        return [IsAuthenticated()]
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AdminDashboardView(generics.GenericAPIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.utils import timezone
        month_start = timezone.localdate().replace(day=1)
        orders = Order.objects.all()
        return Response({
            "products": Product.objects.count(),
            "active_products": Product.objects.filter(is_active=True).count(),
            "orders": orders.count(),
            "pending_orders": orders.filter(status="pending").count(),
            "customers": get_user_model().objects.filter(is_staff=False).count(),
            "revenue": str(orders.exclude(status="cancelled").aggregate(total=Sum("total"))["total"] or 0),
            "month_revenue": str(orders.filter(created_at__date__gte=month_start).exclude(status="cancelled").aggregate(total=Sum("total"))["total"] or 0),
            "recent_orders": OrderSerializer(orders.order_by("-created_at")[:8], many=True).data,
            "low_stock": ProductSerializer(Product.objects.filter(is_active=True, stock__lte=5).order_by("stock")[:8], many=True, context={"request": request}).data,
        })
