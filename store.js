import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./features/cartSlice";
import authReducer from "./features/authSlice";
let savedCart = [];
try { savedCart = JSON.parse(localStorage.getItem("lavrix_cart") || "[]"); } catch { savedCart = []; }
export const store = configureStore({ reducer: { cart: cartReducer, auth: authReducer }, preloadedState: { cart: { items: savedCart } } });
store.subscribe(() => {
  try { localStorage.setItem("lavrix_cart", JSON.stringify(store.getState().cart.items)); } catch { /* storage may be unavailable */ }
});
