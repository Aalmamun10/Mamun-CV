import { useEffect, useState } from "react";
import api from "../api/client";
export default function Support() {
  const [items, setItems] = useState([]), [form, setForm] = useState({ subject: "", message: "" }), [error, setError] = useState(""), [success, setSuccess] = useState("");
  async function load() { try { const { data } = await api.get("/support/"); setItems(data.results || data); } catch { setError("Please sign in to contact customer support."); } }
  useEffect(() => { load(); }, []);
  async function submit(e) { e.preventDefault(); setError(""); setSuccess(""); try { await api.post("/support/", form); setForm({ subject: "", message: "" }); setSuccess("Your message has been sent."); await load(); } catch (err) { setError(JSON.stringify(err.response?.data || "Could not send your message.")); } }
  return <main className="page narrow"><p className="eyebrow">WE ARE HERE TO HELP</p><h1>Customer support</h1>
    <form className="checkout-form" onSubmit={submit}><label>Subject<input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required maxLength="180"/></label><label>Message<textarea rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required/></label>{error && <p className="error">{error}</p>}{success && <p className="success">{success}</p>}<button className="button">Send message</button></form>
    <h2 className="section-title">Your conversations</h2>{items.map((x) => <article className="support-card" key={x.id}><div><b>{x.subject}</b><span>{x.is_resolved ? "Resolved" : "Open"}</span></div><p>{x.message}</p>{x.reply && <blockquote><b>Lavrix Support</b><p>{x.reply}</p></blockquote>}<small>{new Date(x.created_at).toLocaleString()}</small></article>)}
  </main>;
}
