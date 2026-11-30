import { createSlice } from "@reduxjs/toolkit";
const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    setCart: (state, action) => { state.items = action.payload; },
    addLocal: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      if (!product || Number(product.stock) < 1) return;
      const found = state.items.find((x) => x.product?.id === product.id);
      if (found) found.quantity = Math.min((found.quantity || 0) + quantity, Number(product.stock ?? 99));
      else state.items.push({ id: `local-${product.id}`, product, quantity: Math.min(quantity, Number(product.stock ?? 99)) });
    },
    updateLocalQuantity: (state, action) => {
      const item = state.items.find((x) => String(x.id) === String(action.payload.id));
      if (item) item.quantity = Math.max(1, Math.min(Number(action.payload.quantity) || 1, item.product?.stock || 99));
    },
    removeLocal: (state, action) => { state.items = state.items.filter((x) => String(x.id) !== String(action.payload)); },
    clearCart: (state) => { state.items = []; }
  }
});
export const { setCart, addLocal, updateLocalQuantity, removeLocal, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
