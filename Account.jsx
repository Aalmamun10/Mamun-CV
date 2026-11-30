import { useEffect,useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api from "../api/client";
export default function Account(){const user=useSelector(s=>s.auth.username),[orders,setOrders]=useState([]),[error,setError]=useState("");useEffect(()=>{api.get("/orders/").then(r=>setOrders(r.data.results||r.data)).catch(()=>setError("Sign in to view your orders."));},[]);return <main className="page narrow"><p className="eyebrow">YOUR LAVRIX</p><h1>Account</h1><p>Signed in as {user||"guest"}</p>{error&&<p className="error">{error}</p>}<h2 className="section-title">Order history</h2>{orders.map(o=><div className="order-card" key={o.id}><b>Order #{o.id}</b><span>{o.status}</span><strong>৳{Number(o.total).toLocaleString()}</strong><small>{new Date(o.created_at).toLocaleDateString()}</small></div>)}{!orders.length&&!error&&<p className="muted">No orders yet. <Link to="/shop">Start shopping</Link>.</p>}</main>}
