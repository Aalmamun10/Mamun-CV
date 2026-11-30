import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
export default function Wishlist() {
  const [items, setItems] = useState([]), [error, setError] = useState("");
  async function load() { try { const { data } = await api.get("/wishlist/"); setItems(data.results || data); } catch { setError("Sign in to view your wishlist."); } }
  useEffect(() => { load(); }, []);
  async function remove(id) { await api.delete(`/wishlist/${id}/`); setItems((old) => old.filter((x) => x.id !== id)); }
  return <main className="page"><p className="eyebrow">SAVED FOR LATER</p><h1>Your wishlist</h1>{error && <p className="error">{error}</p>}
    <div className="product-grid">{items.map(({ id, product }) => <article className="product-card" key={id}><Link to={`/product/${product.slug}`}><div className="product-image"><img src={product.image_url || "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900"} alt={product.name}/></div><div className="product-meta"><h3>{product.name}</h3><strong>৳{Number(product.price).toLocaleString()}</strong></div></Link><button className="quick-add" onClick={() => remove(id)}>Remove from wishlist</button></article>)}</div>
    {!items.length && !error && <p className="empty">No saved pieces yet. <Link to="/shop">Explore the collection</Link>.</p>}
  </main>;
}
