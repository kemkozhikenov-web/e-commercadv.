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
import HeroShowcase from "../components/hero/HeroShowcase";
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
      <HeroShowcase />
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
          <p className="story-lead">
            Big lectures. Late deadlines. A whole new city. Your next meal
            should be the easy part — fresh, satisfying and made to fit around
            student life.
          </p>
          <div className="story-detail">
            <h3>Grown closer. Chosen with care.</h3>
            <p>
              Our local-first sourcing plan starts with seasonal vegetables and
              leafy greens from farms in and around Shanghai. Choosing what’s in
              season brings variety to your bowl and puts the ingredients
              themselves first. Fish, dairy and other essentials would come from
              suitable specialist suppliers.
            </p>
          </div>
          <div className="story-detail">
            <h3>Freshness comes first.</h3>
            <p>
              The standard we’re building toward is simple — check produce when
              it arrives, keep perishable ingredients chilled and prepare
              smaller batches close to delivery. Crisp vegetables, bright
              flavours and thoughtful handling, from the kitchen to your
              permitted campus collection point.
            </p>
          </div>
          <div className="story-detail">
            <h3>Good fuel. For full-on days.</h3>
            <p>
              Protein, grains, vegetables and fruit bring different nutrients to
              the table. Together, they can help you meet your everyday energy
              and nutrition needs, whether you’re heading to class or taking a
              study break. Student-friendly prices, clear English ingredient
              lists and estimated nutrition make it easier to build eating well
              into your routine.
            </p>
          </div>
          <ShopLink>Find your everyday favourite</ShopLink>
          <span className="story-footnote">
            UniFest is a university prototype. Farm partnerships and freshness
            procedures describe our proposed service.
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
