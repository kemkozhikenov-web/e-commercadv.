import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Leaf,
  Coins,
  Truck,
  X,
} from "lucide-react";
import { categories, products, brandImages, type Category } from "../data";
import { ProductCard, ShopLink } from "../components/UI";
const categoryImages = [0, 4, 9, 12, 14];
export default function Home() {
  const [category, setCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  let filtered = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (p.name + " " + p.ingredients.join(" "))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  filtered = [...filtered].sort((a, b) =>
    sort === "low"
      ? a.price - b.price
      : sort === "high"
        ? b.price - a.price
        : Number(b.featured) - Number(a.featured),
  );
  function select(c: Category | "All") {
    setCategory(c);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  }
  return (
    <>
      <section className="hero">
        <img
          className="hero-photo"
          src={brandImages.hero}
          alt="Fresh salmon bowl with avocado, grains and colourful vegetables"
          fetchPriority="high"
        />
        <div className="hero-content">
          <p className="eyebrow">Healthy meals for student life</p>
          <h1>
            Fresh food,
            <br />
            delivered to <br />
            your campus.
          </h1>
          <p className="hero-description">
            Nutritious bowls, smoothies and everyday essentials for busy
            students in Shanghai.
          </p>
          <a href="#shop" className="button">
            Shop menu <ArrowRight size={18} />
          </a>
          <span className="hero-note">
            A little fresher. A little easier. Every day.
          </span>
        </div>
        <div className="hero-caption">
          Made for your kind of day <span>Shanghai, China</span>
        </div>
      </section>
      <section className="section wrap explore">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Something good for every day</p>
            <h2>Explore our menu</h2>
          </div>
          <a href="#shop" className="text-link">
            View all <ArrowRight size={17} />
          </a>
        </div>
        <div className="category-grid">
          {categories.map((c, i) => (
            <button className="category-card" onClick={() => select(c)} key={c}>
              <div>
                <img
                  src={products[categoryImages[i]].image}
                  alt=""
                  loading="lazy"
                />
              </div>
              <span>
                {c}
                <ArrowUpRight size={19} />
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="section wrap favourites">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The campus crowd-pleasers</p>
            <h2>Student favourites</h2>
          </div>
          <span className="section-aside">
            Your next everyday favourite is here.
          </span>
        </div>
        <div className="product-grid">
          {products
            .filter((p) => p.featured)
            .map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
        </div>
      </section>
      <section id="shop" className="section wrap shop">
        <div className="section-heading shop-heading">
          <div>
            <p className="eyebrow">Fresh picks. Fair prices.</p>
            <h2>Shop our menu</h2>
            <p>Good food, however your day looks.</p>
          </div>
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search meals, drinks, essentials…"
              aria-label="Search products"
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={16} />
              </button>
            )}
          </label>
        </div>
        <div className="catalogue-toolbar">
          <div className="filters" role="group" aria-label="Product category">
            {(["All", ...categories] as const).map((c) => (
              <button
                key={c}
                className={category === c ? "selected" : ""}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </div>
        <div className="catalogue-result" aria-live="polite">
          {filtered.length} fresh {filtered.length === 1 ? "pick" : "picks"}
          {category !== "All" ? ` in ${category.toLowerCase()}` : ""}
        </div>
        {filtered.length ? (
          <div className="product-grid" key={category + query + sort}>
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <h3>No fresh picks found</h3>
            <p>Try a different ingredient or explore the whole menu.</p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Show all products
            </button>
          </div>
        )}
        <p className="demo-note">
          Our sample menu uses illustrative photography. Ingredients, portions
          and availability are demonstration content.
        </p>
      </section>
      <section className="story">
        <div className="story-image">
          <img
            src={brandImages.story}
            alt="Wholesome ingredients in a freshly prepared bowl"
            loading="lazy"
          />
        </div>
        <div className="story-copy">
          <p className="eyebrow">From farm to campus</p>
          <h2>
            Good food.
            <br />
            Better student life.
          </h2>
          <p>
            Between lectures, deadlines and finding your feet in a new city,
            eating well should feel easy.
          </p>
          <p>
            That’s the idea behind UniFest. Seasonal ingredients from local
            farms, balanced meals at fair prices, and delivery that fits around
            campus life.
          </p>
          <ShopLink>Find your everyday favourite</ShopLink>
          <span className="story-footnote">
            Local sourcing is part of our proposed business model.
          </span>
        </div>
      </section>
      <section className="benefits wrap">
        {[
          [Leaf, "Fresh ingredients", "Simple, seasonal and full of goodness."],
          [
            Coins,
            "Student-friendly prices",
            "Everyday meals. Down-to-earth prices.",
          ],
          [
            Truck,
            "Convenient campus delivery",
            "Your dorm or permitted collection point.",
          ],
        ].map(([Icon, title, copy]) => {
          const I = Icon as typeof Leaf;
          return (
            <div key={String(title)}>
              <I size={30} strokeWidth={1.2} />
              <div>
                <h3>{String(title)}</h3>
                <p>{String(copy)}</p>
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
