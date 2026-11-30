import api from "./client";

export async function fetchCart() {
  const { data } = await api.get("/cart/");
  return data.results || data;
}

export async function mergeGuestCart(items = []) {
  const guestItems = items.filter((item) => String(item.id).startsWith("local-"));
  for (const item of guestItems) {
    await api.post("/cart/", { product_id: item.product.id, quantity: item.quantity });
  }
  return fetchCart();
}

export async function addToCart(product, quantity = 1) {
  await api.post("/cart/", { product_id: product.id, quantity });
  return fetchCart();
}
