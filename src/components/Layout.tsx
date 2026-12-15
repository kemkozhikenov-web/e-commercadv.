import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, Outlet } from "react-router-dom";
import { ShoppingBag, Menu, X, Check, ArrowUpRight } from "lucide-react";
import { SiteCursor } from "./SiteCursor";
import { useCart } from "../cart";
export default function Layout() {
  const site = useRef<HTMLDivElement>(null);
  const { count, toast } = useCart();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    const timer = setTimeout(() => {
      if (location.hash)
        document.getElementById(location.hash.slice(1))?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      else window.scrollTo(0, 0);
    }, 60);
    document.title = `${location.pathname === "/cart" ? "Your bag" : location.pathname === "/nutrition" ? "Nutrition" : location.pathname === "/contact" ? "Contact" : "Fresh food for student life"} — UniFest.`;
    return () => clearTimeout(timer);
  }, [location]);
  return (
    <div className="site-shell" ref={site}>
      <SiteCursor scope={site} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="header-inner">
          <Link className="wordmark" to="/" aria-label="UniFest home">
            UniFest<span>.</span>
          </Link>
          <nav
            aria-label="Main navigation"
            className={open ? "nav open" : "nav"}
          >
            <NavLink to="/" end>
              Home
            </NavLink>
            <Link
              to="/#shop"
              className={location.hash === "#shop" ? "active" : ""}
            >
              Shop
            </Link>
            <NavLink to="/nutrition">Nutrition</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <div className="header-actions">
            <Link
              className="bag-link"
              to="/cart"
              aria-label={`Shopping bag, ${count} items`}
            >
              <ShoppingBag size={22} strokeWidth={1.5} />
              <span key={count} className="bag-count">
                {count}
              </span>
            </Link>
            <button
              className="menu-toggle"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer>
        <div className="footer-top wrap">
          <div>
            <Link className="wordmark" to="/">
              UniFest.
            </Link>
            <p>
              Good food for your everyday.
              <br />
              Made for student life in Shanghai.
            </p>
          </div>
          <div>
            <span className="footer-label">Explore</span>
            <Link to="/">Home</Link>
            <Link to="/#shop">Shop our menu</Link>
            <Link to="/nutrition">Nutrition calculator</Link>
            <Link to="/contact">
              Contact <ArrowUpRight size={13} />
            </Link>
          </div>
          <div>
            <span className="footer-label">Campus delivery</span>
            <p>
              To your dorm or permitted collection point.
              <br />
              ¥5 delivery · Free on orders ¥60+
            </p>
            <Link to="/contact#delivery">
              How it works <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
        <div className="footer-bottom wrap">
          <span>
            © {new Date().getFullYear()} UniFest. Fresh food. Better days.
          </span>
          <span>University project · Demonstration store</span>
        </div>
      </footer>
      <div className={`toast ${toast ? "visible" : ""}`} role="status">
        {toast && (
          <>
            <Check size={17} />
            {toast}
            <Link to="/cart">View bag</Link>
          </>
        )}
      </div>
    </div>
  );
}
