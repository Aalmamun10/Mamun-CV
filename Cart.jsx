import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, setCart, updateLocalQuantity, removeLocal } from "../features/cartSlice";
import { fetchCart } from "../api/cart";
import api from "../api/client";
export default function Cart() {
  const items = useSelector((s) => s.cart.items), dispatch = useDispatch(), navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("lavrix_access"));
  useEffect(() => { if (loggedIn) fetchCart().then((data) => dispatch(setCart(data))).catch(() => {}); }, [dispatch, loggedIn]);
  const subtotal = useMemo(() => items.reduce((sum, x) => sum + Number(x.product?.price || 0) * x.quantity, 0), [items]);
  async function changeQuantity(item, quantity) {
    if (quantity < 1) return;
    if (loggedIn && !String(item.id).startsWith("local-")) {
      try { await api.patch(`/cart/${item.id}/`, { quantity }); dispatch(setCart(await fetchCart())); }
      catch (error) { alert(error.response?.data?.quantity?.[0] || "Could not update quantity."); }
    } else dispatch(updateLocalQuantity({ id: item.id, quantity }));
  }
  async function remove(item) {
    if (loggedIn && !String(item.id).startsWith("local-")) await api.delete(`/cart/${item.id}/`);
    dispatch(removeLocal(item.id));
  }
  async function clear() {
    if (loggedIn) await Promise.all(items.filter((x) => !String(x.id).startsWith("local-")).map((x) => api.delete(`/cart/${x.id}/`)));
    dispatch(clearCart());
  }
  return <main className="page narrow"><p className="eyebrow">YOUR SELECTION</p><h1>Shopping bag</h1>
    {!items.length ? <div className="empty">Your bag is waiting for something special.<p><Link className="text-link" to="/shop">Explore the collection →</Link></p></div> : <>
      <div className="cart-list">{items.map((item) => <div className="cart-row" key={item.id}>
        <img src={item.product.image_url || "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200"} alt={item.product.name}/>
        <div><b>{item.product.name}</b><p>৳{Number(item.product.price).toLocaleString()} each</p><div className="quantity-control"><button onClick={() => changeQuantity(item, item.quantity - 1)} aria-label="Decrease">−</button><span>{item.quantity}</span><button onClick={() => changeQuantity(item, item.quantity + 1)} aria-label="Increase">+</button><button className="remove-item" onClick={() => remove(item)}>Remove</button></div></div>
        <strong>৳{(Number(item.product.price) * item.quantity).toLocaleString()}</strong>
      </div>)}</div>
      <div className="cart-total"><span>Subtotal</span><b>৳{subtotal.toLocaleString()}</b></div>
      <p className="muted">৳80 delivery for orders below ৳5,000. Free delivery on orders of ৳5,000 or more.</p>
      <button className="button" onClick={() => navigate("/checkout")}>Continue to checkout</button><button className="text-link clear-btn" onClick={clear}>Clear bag</button>
    </>}
  </main>;
}
