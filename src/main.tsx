import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { CartProvider } from "./cart";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Contact from "./pages/Contact";

import "./fonts.css";
import "./styles.css";
import "./pages/Nutrition.css";
const Cart = React.lazy(() => import("./pages/Cart"));
const NutritionPage = React.lazy(() => import("./pages/Nutrition"));
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="product/:slug" element={<Product />} />
            <Route
              path="cart"
              element={
                <React.Suspense
                  fallback={
                    <div className="wrap empty-state" role="status">
                      Loading your bag…
                    </div>
                  }
                >
                  <Cart />
                </React.Suspense>
              }
            />
            <Route path="contact" element={<Contact />} />
            <Route
              path="nutrition"
              element={
                <React.Suspense
                  fallback={
                    <div className="wrap nutrition-page" role="status">
                      Loading calculator…
                    </div>
                  }
                >
                  <NutritionPage />
                </React.Suspense>
              }
            />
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
