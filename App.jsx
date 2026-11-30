import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import Wishlist from "./pages/Wishlist";
import Support from "./pages/Support";
import Admin from "./pages/Admin";
function Footer(){return <footer className="footer"><Link className="brand" to="/">LAVRIX<span>.</span></Link><p>Crafted for the everyday. Made to last.</p><small>© {new Date().getFullYear()} Lavrix. All rights reserved.</small></footer>}
import { Link } from "react-router-dom";
export default function App(){return <><Navbar/><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:slug" element={<Product/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth register/>}/><Route path="/account" element={<Account/>}/><Route path="/wishlist" element={<Wishlist/>}/><Route path="/support" element={<Support/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<main className="page">Page not found.</main>}/></Routes><Footer/></>}
