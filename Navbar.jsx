import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingBag, User, LogOut, LayoutDashboard } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { loggedOut } from "../features/authSlice";
import { clearCart } from "../features/cartSlice";
export default function Navbar() {
  const count = useSelector(s => s.cart.items.reduce((n, x) => n + x.quantity, 0));
  const username = useSelector(s => s.auth.username);
  const dispatch = useDispatch(); const navigate = useNavigate();
  function logout() { localStorage.removeItem("lavrix_access"); localStorage.removeItem("lavrix_refresh"); localStorage.removeItem("lavrix_username"); dispatch(loggedOut()); dispatch(clearCart()); navigate("/"); }
  return <header className="nav"><Link className="brand" to="/">LAVRIX<span>.</span></Link><nav><NavLink to="/shop">Shop</NavLink><NavLink to="/wishlist">Wishlist</NavLink><NavLink to="/support">Support</NavLink><a href="/#story">Our Story</a></nav><div className="nav-actions"><Link to={username ? "/account" : "/login"} aria-label="Account"><User size={19}/></Link>{username && <Link to="/admin" aria-label="Admin dashboard"><LayoutDashboard size={18}/></Link>}{username && <button className="icon-btn" onClick={logout} title="Log out"><LogOut size={18}/></button>}<Link className="cart-link" to="/cart"><ShoppingBag size={19}/><span>{count}</span></Link></div></header>;
}
