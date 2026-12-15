import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Truck, ArrowLeft } from "lucide-react";
import { products, money } from "../data";
import { useCart } from "../cart";
import { minerals } from "../nutrition/model";
import { ProductCard, Quantity } from "../components/UI";
export default function Product() {
  const { slug } = useParams();
  const product = products.find((p) => p.slug === slug);
  const [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  useEffect(() => setQuantity(1), [slug]);
  if (!product)
    return (
      <section className="wrap empty-state">
        <h1>That’s off the menu.</h1>
        <p>
          We couldn’t find this product. There’s plenty more goodness to
          explore.
        </p>
        <Link to="/#shop" className="button">
          Back to shop
        </Link>
      </section>
    );
  const related = products
    .filter((p) => p.id !== product.id)
    .sort(
      (a, b) =>
        Number(b.category === product.category) -
        Number(a.category === product.category),
    )
    .slice(0, 4);
  return (
    <div className="wrap product-page" key={product.id}>
      <Link to="/#shop" className="back-link">
        <ArrowLeft size={16} /> Back to shop
      </Link>
      <section className="product-detail">
        <div className="detail-photo">
          <img src={product.images?.[0] || product.image} alt={product.name} />
          <span>Illustrative product photography</span>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{money(product.price)}</p>
          <p>{product.description}</p>
          <p className="portion">One good portion · {product.portion}</p>
          <label className="quantity-label">Quantity</label>
          <Quantity value={quantity} onChange={setQuantity} />
          <button
            className="button add-button"
            disabled={!product.available}
            onClick={() => add(product.id, quantity)}
          >
            {product.available ? "Add to bag" : "Currently unavailable"}{" "}
            <span>{money(product.price * quantity)}</span>
          </button>
          <div className="delivery-note">
            <Truck size={22} strokeWidth={1.4} />
            <p>
              Campus delivery, made simple.
              <br />
              <small>¥5 delivery · Free on orders ¥60+</small>
            </p>
          </div>
        </div>
      </section>
      <section className="product-info">
        <details open>
          <summary>Ingredients & allergens</summary>
          <p>{product.ingredients.join(", ")}.</p>
          <p>
            <strong>Allergens</strong> · {product.allergens}.
          </p>
          <p className="muted">
            Sample recipe. Our demo cannot accommodate allergy requests. For
            real food purchases, always confirm ingredients and cross-contact
            risks with the supplier.
          </p>
        </details>
        <details open>
          <summary>Nutrition & portion</summary>
          <p>Portion size · {product.portion}</p>
          <p>
            Approximate recipe values per whole portion ·{" "}
            {product.nutrition.weight} g. Actual preparation varies.
          </p>
          <div className="nutrition-metrics">
            {[
              ["Energy", product.nutrition.calories, "kcal"],
              ["Protein", product.nutrition.protein, "g"],
              ["Carbohydrates", product.nutrition.carbs, "g"],
              ["Fat", product.nutrition.fat, "g"],
              ["Fiber", product.nutrition.fiber, "g"],
            ].map(([label, value, unit]) => (
              <div key={label}>
                <strong>
                  {value} <small>{unit}</small>
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <h3>Estimated minerals</h3>
          <dl className="mineral-list">
            {minerals.map(([id, label, unit]) => (
              <div key={id}>
                <dt>{label}</dt>
                <dd>
                  {product.nutrition.minerals[id]} {unit}
                </dd>
              </div>
            ))}
          </dl>
          <p>
            Illustrative estimates, not verified nutrition labels. Values apply
            to the full portion or pack, including the whole vegetable box.
          </p>
          <Link className="text-link" to="/nutrition">
            Calculate your daily needs →
          </Link>
        </details>
        <details>
          <summary>Delivery & storage</summary>
          <p>
            Select a demonstration delivery window in your bag. Dormitory access
            depends on campus rules. Where access is restricted, choose a
            permitted collection point.
          </p>
          <p>
            Enjoy ready-to-eat meals promptly. Refrigerate perishable items at
            0–4°C and follow the final product label. No food is dispatched by
            this prototype.
          </p>
        </details>
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>A little more goodness</h2>
          <Link to="/#shop" className="text-link">
            Explore the menu
          </Link>
        </div>
        <div className="product-grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
