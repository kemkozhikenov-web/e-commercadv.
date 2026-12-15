import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { CartProvider } from "./cart";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Contact from "./pages/Contact";
import NutritionPage from "./pages/Nutrition";
import "./fonts.css";
import "./styles.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="product/:slug" element={<Product />} />
            <Route path="cart" element={<Cart />} />
            <Route path="contact" element={<Contact />} />
            <Route path="nutrition" element={<NutritionPage />} />
            <Route
              path="*"
              element={
                <section className="wrap empty-state">
                  <h1>A little off the beaten path.</h1>
                  <p>This page isn’t here. Let’s find you something good.</p>
                  <Link to="/" className="button">
                    Back to home
                  </Link>
                </section>
              }
            />
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
