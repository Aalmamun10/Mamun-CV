import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addLocal, setCart } from "../features/cartSlice";
import api from "../api/client";
import { ShoppingBag, Heart } from "lucide-react";
export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const image = product.image_url || "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900";
  async function add() {
    if (!localStorage.getItem("lavrix_access")) { dispatch(addLocal({ product, quantity: 1 })); return; }
    try {
      await api.post("/cart/", { product_id: product.id, quantity: 1 });
      const { data } = await api.get("/cart/"); dispatch(setCart(data.results || data));
    } catch (e) { alert(e.response?.data?.quantity?.[0] || "Could not add item. Check stock."); }
  }
  async function save() {
    if (!localStorage.getItem("lavrix_access")) { alert("Sign in to save products to your wishlist."); return; }
    try { await api.post("/wishlist/", { product_id: product.id }); alert("Added to wishlist."); }
    catch (e) { alert(e.response?.data?.non_field_errors?.[0] || "Already saved or unable to save."); }
  }
  return <article className="product-card"><div className="product-image"><Link to={`/product/${product.slug}`}><img src={image} alt={product.name}/><span className="image-tag">LAVRIX ESSENTIALS</span></Link><button className="wishlist-quick" onClick={save} aria-label="Save to wishlist"><Heart size={16}/></button></div><Link to={`/product/${product.slug}`}><div className="product-meta"><div><h3>{product.name}</h3><p>{product.category_name}</p></div><strong>৳{Number(product.price).toLocaleString()}</strong></div></Link><button className="quick-add" onClick={add} disabled={!product.stock}><ShoppingBag size={16}/> {product.stock ? "Add to bag" : "Out of stock"}</button></article>;
}
