# LAVRIX — Full-Stack Leather Goods E-Commerce

Lavrix is a responsive e-commerce storefront for premium leather products. It contains a Django REST Framework API and a React/Vite storefront.

## Technology

- Backend: Python 3.11+, Django 5.2, Django REST Framework, SimpleJWT
- Database: SQLite for local development; PostgreSQL supported through `DATABASE_URL`
- Frontend: React 18, Vite, React Router, Redux Toolkit, Axios, Tailwind CSS
- Media: Django media uploads with Pillow

## Included features

### Storefront
- Responsive landing page and product catalog
- Product detail pages, categories, keyword search, price range and sorting
- Guest shopping cart and authenticated server-side cart
- Guest-cart merge after sign-in
- Wishlist for authenticated customers
- JWT registration, login, refresh and logout
- Checkout with Cash on Delivery, stock validation and order creation
- Account page with order history
- Customer support messages and staff replies

### Administration
- Django Admin for product/category management, order status updates and support replies
- Staff-only dashboard API with sales, order, customer, low-stock and recent-order summaries

## Project structure

```text
lavrix/
├── backend/
│   ├── config/          # Django settings and root URLs
│   ├── store/           # Models, serializers, API views, admin and tests
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/api/         # Axios client and cart helpers
    ├── src/components/  # Navbar and product card
    ├── src/features/    # Redux auth/cart state
    ├── src/pages/       # Store, account, support and admin pages
    └── .env.example
```

## Run locally

### 1. Backend

```bash
cd backend
python -m venv .venv

# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
# Copy .env.example to .env and replace SECRET_KEY for any non-local use
python manage.py makemigrations store
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_demo  # optional: adds sample bags, belts and wallets
python manage.py runserver
```

API root: `http://127.0.0.1:8000/api/`
Admin: `http://127.0.0.1:8000/admin/`

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
# Copy .env.example to .env.local if you need a different API URL
npm run dev
```

Frontend: `http://localhost:5173/`

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register/` | Public | Customer registration |
| POST | `/api/auth/token/` | Public | Obtain JWT pair |
| POST | `/api/auth/token/refresh/` | Public | Refresh access token |
| GET | `/api/categories/` | Public | List categories |
| GET | `/api/products/` | Public | Product listing and filters |
| GET | `/api/products/{slug}/` | Public | Product detail |
| GET/POST | `/api/cart/` | Authenticated | View/add cart items |
| PATCH/DELETE | `/api/cart/{id}/` | Authenticated | Update/remove cart item |
| GET/POST | `/api/wishlist/` | Authenticated | View/add wishlist items |
| DELETE | `/api/wishlist/{id}/` | Authenticated | Remove wishlist item |
| POST | `/api/orders/checkout/` | Authenticated | Create an order from cart |
| GET | `/api/orders/` | Authenticated | Customer order history; staff can view all |
| GET/POST | `/api/support/` | Authenticated | Customer support messages |
| PATCH | `/api/support/{id}/` | Staff | Reply/resolve support messages |
| GET | `/api/admin/dashboard/` | Staff | Dashboard metrics |

Product query parameters: `search`, `category`, `min_price`, `max_price`, `ordering`. Supported ordering values include `price`, `-price`, `created_at`, `-created_at`, `name`, and `-name`.

## Add products

1. Sign in at `/admin/` with the Django superuser.
2. Create categories first.
3. Create products, set prices and stock, and upload product images.
4. Visit `/shop` to see the products.

## Tests and production checklist

Run backend tests with:

```bash
cd backend
python manage.py test
```

Before public production launch:
- Set a strong `SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` and PostgreSQL `DATABASE_URL`.
- Serve media through durable object storage/CDN and static files through a production static server.
- Configure HTTPS, backups, logging, monitoring, and email delivery.
- Configure an actual payment provider account before enabling online payments. The included checkout intentionally supports Cash on Delivery only; no live payment credentials are bundled.
- Add deployment-specific integration tests and run frontend `npm run build`.

## Notes

This is a functional MVP foundation, not a payment-provider-certified production deployment. No real payment credentials, shipping-provider credentials, or cloud storage credentials are included. Customer passwords are handled by Django's password hashing and customer APIs are JWT-protected.
