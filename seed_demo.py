from decimal import Decimal
from django.core.management.base import BaseCommand
from store.models import Category, Product


class Command(BaseCommand):
    help = "Create a small set of demo categories and leather products."

    def handle(self, *args, **options):
        catalog = {
            "Bags": [
                ("Heritage Leather Tote", "A spacious everyday tote with a clean silhouette and practical interior storage.", "4200.00", 18),
                ("Classic Crossbody Bag", "A compact crossbody designed for hands-free daily carry.", "3650.00", 14),
                ("Weekender Duffel", "A roomy travel companion with a timeless leather finish.", "7800.00", 7),
            ],
            "Belts": [
                ("Essential Leather Belt", "A versatile leather belt with a refined metal buckle.", "1450.00", 25),
                ("Heritage Stitch Belt", "A classic belt featuring subtle edge stitching.", "1850.00", 12),
            ],
            "Wallets": [
                ("Slim Bifold Wallet", "A slim bifold wallet with dedicated card slots and cash storage.", "1250.00", 30),
                ("Minimal Card Holder", "A compact card holder for the essentials.", "850.00", 35),
            ],
        }
        created = 0
        for category_name, products in catalog.items():
            category, _ = Category.objects.get_or_create(name=category_name)
            for name, description, price, stock in products:
                _, was_created = Product.objects.update_or_create(
                    name=name,
                    defaults={"category": category, "description": description, "price": Decimal(price), "stock": stock, "is_active": True},
                )
                created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f"Demo catalog ready. {created} products added."))
