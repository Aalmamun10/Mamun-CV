import { useEffect, useState } from "react";
import api from "../api/client";
export default function Admin() {
  const [data, setData] = useState(null), [error, setError] = useState("");
  useEffect(() => { api.get("/admin/dashboard/").then((r) => setData(r.data)).catch(() => setError("Admin access required. Sign in with a staff account.")); }, []);
  if (error) return <main className="page narrow"><h1>Admin dashboard</h1><p className="error">{error}</p></main>;
  if (!data) return <main className="page">Loading dashboard…</main>;
  const stats = [["Total products", data.products], ["Active products", data.active_products], ["Orders", data.orders], ["Pending orders", data.pending_orders], ["Customers", data.customers], ["Total revenue", `৳${Number(data.revenue).toLocaleString()}`], ["Revenue this month", `৳${Number(data.month_revenue).toLocaleString()}`]];
  return <main className="page"><p className="eyebrow">STORE MANAGEMENT</p><h1>Admin dashboard</h1><div className="stats-grid">{stats.map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div>
    <div className="admin-columns"><section><h2 className="section-title">Recent orders</h2>{data.recent_orders.map((o) => <div className="admin-row" key={o.id}><b>#{o.id} · {o.full_name}</b><span>{o.status}</span><strong>৳{Number(o.total).toLocaleString()}</strong></div>)}</section><section><h2 className="section-title">Low stock</h2>{data.low_stock.map((p) => <div className="admin-row" key={p.id}><b>{p.name}</b><span>{p.stock} left</span></div>)}</section></div>
    <p className="muted">For product, category, order-status and support-reply management, use the Django Admin at <code>/admin/</code>.</p>
  </main>;
}
