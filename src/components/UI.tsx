import { Link } from "react-router-dom";
import { Plus, Minus, ArrowUpRight } from "lucide-react";
import { money, type Product } from "../data";
import { useCart } from "../cart";
export function Quantity({
  value,
  onChange,
  name = "Quantity",
}: {
  value: number;
  onChange: (q: number) => void;
  name?: string;
}) {
  return (
    <div className="quantity">
      <button
        type="button"
        aria-label={`Decrease ${name}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label={`Increase ${name}`}
        disabled={value >= 99}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
export function ProductCard({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const { add } = useCart();
  return (
    <article
      className="product-card"
      style={{ animationDelay: `${(index % 4) * 45}ms` }}
    >
      <Link to={`/product/${product.slug}`} className="product-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width="400"
          height="440"
        />
      </Link>
      <div className="product-meta">
        <div>
          <Link to={`/product/${product.slug}`} className="product-name">
            {product.name}
          </Link>
          <span className="product-nutrition">
            ≈ {product.nutrition.calories} kcal · {product.nutrition.weight} g
          </span>
          <span className="price">{money(product.price)}</span>
        </div>
        <button
          className="quick-add"
          aria-label={`Add ${product.name} to bag`}
          onClick={() => add(product.id)}
          disabled={!product.available}
        >
          <Plus size={18} />
        </button>
      </div>
    </article>
  );
}
export function ShopLink({
  children = "Back to shop",
  className = "text-link",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link to="/#shop" className={className}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
