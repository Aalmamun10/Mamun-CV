from django.contrib import admin
from .models import Category, Product, CartItem, WishlistItem, Order, OrderItem, SupportMessage

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "stock", "is_active", "created_at")
    list_filter = ("category", "is_active")
    search_fields = ("name", "description")
    list_editable = ("price", "stock", "is_active")
class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "product_name", "unit_price", "quantity")
@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "full_name", "total", "status", "created_at")
    list_filter = ("status", "created_at")
    list_editable = ("status",)
    inlines = [OrderItemInline]
@admin.register(SupportMessage)
class SupportAdmin(admin.ModelAdmin):
    list_display = ("subject", "user", "is_resolved", "created_at")
    list_editable = ("is_resolved",)
admin.site.register(CartItem)
admin.site.register(WishlistItem)
