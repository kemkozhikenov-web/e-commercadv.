import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  ArrowRight,
  Check,
  Trash2,
  ArrowLeft,
  MapPin,
} from "lucide-react";
import { useCart } from "../cart";
import { products, money, deliveryFee } from "../data";
import { Quantity } from "../components/UI";
type Delivery = {
  name: string;
  phone: string;
  university: string;
  campus: string;
  building: string;
  room: string;
  time: string;
  instructions: string;
};
const initial: Delivery = {
  name: "",
  phone: "",
  university: "",
  campus: "",
  building: "",
  room: "",
  time: "",
  instructions: "",
};
const campuses: Record<string, string[]> = {
  "Fudan University": ["Handan campus", "Jiangwan campus"],
  "Shanghai Jiao Tong University": ["Minhang campus", "Xuhui campus"],
  "Tongji University": ["Siping Road campus", "Jiading campus"],
};
export default function Cart() {
  const { items, setQuantity, clear } = useCart();
  const [d, setD] = useState<Delivery>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [review, setReview] = useState(false);
  const [order, setOrder] = useState<{
    id: string;
    delivery: Delivery;
    total: number;
    count: number;
  } | null>(null);
  const subtotal = items.reduce(
    (s, x) => s + products.find((p) => p.id === x.id)!.price * x.quantity,
    0,
  );
  const fee = deliveryFee(subtotal);
  function update(key: keyof Delivery, value: string) {
    setD((v) => ({
      ...v,
      [key]: value,
      ...(key === "university" ? { campus: "" } : {}),
    }));
    setReview(false);
    setErrors((e) => ({ ...e, [key]: "" }));
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    for (const k of [
      "name",
      "phone",
      "university",
      "campus",
      "building",
      "room",
      "time",
    ] as const)
      if (!d[k].trim()) next[k] = "Please complete this field.";
    if (
      d.phone &&
      (!/^\+?[\d\s()-]{7,22}$/.test(d.phone.trim()) ||
        d.phone.replace(/\D/g, "").length < 7 ||
        d.phone.replace(/\D/g, "").length > 15)
    )
      next.phone =
        "Enter a valid contact number, including country code if needed.";
    setErrors(next);
    if (Object.keys(next).length) {
      setReview(false);
      setTimeout(
        () =>
          document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        0,
      );
      return;
    }
    setReview(true);
    setTimeout(
      () =>
        document
          .getElementById("delivery-review")
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      0,
    );
  }
  function place() {
    setOrder({
      id: `UF-${Date.now().toString(36).toUpperCase()}`,
      delivery: { ...d },
      total: subtotal + fee,
      count: items.reduce((s, i) => s + i.quantity, 0),
    });
    clear();
    setD(initial);
    window.scrollTo(0, 0);
  }
  const field = (
    key: keyof Delivery,
    label: string,
    props: Record<string, string> = {},
  ) => (
    <label className="field">
      {label}
      <input
        name={key}
        value={d[key]}
        onChange={(e) => update(key, e.target.value)}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
        required
        maxLength={120}
        {...props}
      />
      {errors[key] && (
        <span className="field-error" id={`${key}-error`}>
          {errors[key]}
        </span>
      )}
    </label>
  );
  if (order)
    return (
      <section className="wrap confirmation">
        <span className="confirmation-icon">
          <Check size={32} />
        </span>
        <p className="eyebrow">A fresh start to your day</p>
        <h1>Your demo order is in.</h1>
        <p>
          Thanks, {order.delivery.name}. Here’s what your campus delivery would
          look like.
        </p>
        <div className="confirmation-card">
          <span className="eyebrow">{order.id}</span>
          <h3>{order.delivery.university}</h3>
          <p>
            {order.delivery.campus}
            <br />
            {order.delivery.building} · {order.delivery.room}
          </p>
          <p>
            <strong>{order.delivery.time}</strong>
            <br />
            {order.delivery.phone}
          </p>
          {order.delivery.instructions && <p>{order.delivery.instructions}</p>}
          <div className="summary-line">
            <span>{order.count} items · Demo total</span>
            <strong>{money(order.total)}</strong>
          </div>
        </div>
        <p className="demo-note">
          Demonstration only. No payment was taken, no order was transmitted and
          no delivery is scheduled. Personal details are held only in this
          page’s memory.
        </p>
        <Link to="/#shop" className="button">
          Back to the menu <ArrowRight size={18} />
        </Link>
      </section>
    );
  if (!items.length)
    return (
      <section className="wrap empty-state">
        <ShoppingBag size={52} strokeWidth={1} />
        <p className="eyebrow">Room for something good</p>
        <h1>Your bag is feeling a little empty.</h1>
        <p>
          A nourishing bowl, a bright smoothie, a better kind of study break.
          <br />
          Let’s find your next favourite.
        </p>
        <Link className="button" to="/#shop">
          Explore the menu <ArrowRight size={18} />
        </Link>
      </section>
    );
  return (
    <section className="wrap cart-page">
      <Link to="/#shop" className="back-link">
        <ArrowLeft size={16} /> Continue shopping
      </Link>
      <div className="page-heading">
        <p className="eyebrow">Good choices, all together</p>
        <h1>
          Your bag
          <span className="heading-count">
            {items.reduce((s, x) => s + x.quantity, 0)}
          </span>
        </h1>
        <p>A little goodness, on its way to campus.</p>
      </div>
      <div className="cart-layout">
        <div>
          <div className="cart-items">
            {items.map((item) => {
              const p = products.find((p) => p.id === item.id)!;
              return (
                <article className="cart-item" key={item.id}>
                  <Link to={`/product/${p.slug}`}>
                    <img src={p.image} alt={p.name} />
                  </Link>
                  <div>
                    <span className="eyebrow">{p.category}</span>
                    <Link to={`/product/${p.slug}`}>
                      <h3>{p.name}</h3>
                    </Link>
                    <p>
                      {money(p.price)} · {p.portion}
                    </p>
                    <Quantity
                      name={p.name}
                      value={item.quantity}
                      onChange={(q) => setQuantity(item.id, q)}
                    />
                  </div>
                  <div className="cart-item-end">
                    <strong>{money(p.price * item.quantity)}</strong>
                    <button
                      className="remove-button"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => setQuantity(item.id, 0)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <form id="delivery-form" onSubmit={submit} noValidate>
            <div className="delivery-heading">
              <MapPin size={23} strokeWidth={1.4} />
              <div>
                <h2>Your campus, your doorstep.</h2>
                <p>Tell us where you’d like your demo delivery.</p>
              </div>
            </div>
            <p className="form-note">
              Use sample details for this university demonstration. Nothing is
              sent externally.
            </p>
            <div className="form-grid">
              {field("name", "Customer name", {
                autoComplete: "name",
                placeholder: "Your full name",
              })}
              {field("phone", "Contact number", {
                type: "tel",
                autoComplete: "tel",
                placeholder: "+86 138 0000 0000",
              })}
              <label className="field">
                University
                <select
                  aria-label="University"
                  required
                  value={
                    Object.hasOwn(campuses, d.university)
                      ? d.university
                      : d.university
                        ? "other"
                        : ""
                  }
                  onChange={(e) =>
                    update(
                      "university",
                      e.target.value === "other"
                        ? "Other university"
                        : e.target.value,
                    )
                  }
                  aria-invalid={!!errors.university}
                >
                  <option value="">Select your university</option>
                  {Object.keys(campuses).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                  <option value="other">Other university</option>
                </select>
                {errors.university && (
                  <span className="field-error">{errors.university}</span>
                )}
              </label>
              {Object.hasOwn(campuses, d.university) ? (
                <label className="field">
                  Campus
                  <select
                    aria-label="Campus"
                    required
                    value={d.campus}
                    onChange={(e) => update("campus", e.target.value)}
                    aria-invalid={!!errors.campus}
                  >
                    <option value="">Select your campus</option>
                    {campuses[d.university].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  {errors.campus && (
                    <span className="field-error">{errors.campus}</span>
                  )}
                </label>
              ) : (
                field("campus", "Campus", { placeholder: "Campus name" })
              )}
              {d.university &&
                !Object.hasOwn(campuses, d.university) &&
                field("university", "Your university name", {
                  placeholder: "Enter your university",
                })}
              {field("building", "Dormitory building", {
                placeholder: "e.g. International Residence, Building 3",
              })}
              {field("room", "Room or permitted delivery point", {
                placeholder: "e.g. Room 402 or residence reception",
              })}
              <label className="field full">
                Preferred delivery time
                <select
                  required
                  value={d.time}
                  onChange={(e) => update("time", e.target.value)}
                  aria-invalid={!!errors.time}
                >
                  <option value="">Choose a demo delivery window</option>
                  <option>Tomorrow · 08:00–10:00</option>
                  <option>Tomorrow · 12:00–14:00</option>
                  <option>Tomorrow · 18:00–20:00</option>
                </select>
                {errors.time && (
                  <span className="field-error">{errors.time}</span>
                )}
              </label>
              <label className="field full">
                Delivery instructions{" "}
                <span className="optional">(optional)</span>
                <textarea
                  value={d.instructions}
                  maxLength={500}
                  onChange={(e) => update("instructions", e.target.value)}
                  placeholder="Anything that helps us find your collection point?"
                  rows={3}
                />
              </label>
            </div>
            <p className="form-note">
              Campus access is subject to university regulations. Use a
              permitted collection point when dorm access is restricted.
              Campuses and time windows are examples, with no service
              affiliation.
            </p>
            <button type="submit" className="button">
              Review delivery <ArrowRight size={17} />
            </button>
          </form>
          {review && (
            <section
              id="delivery-review"
              className="delivery-review"
              aria-live="polite"
            >
              <p className="eyebrow">One last look</p>
              <h2>Your delivery summary</h2>
              <p>
                <strong>{d.name}</strong> · {d.phone}
                <br />
                {d.university}, {d.campus}
                <br />
                {d.building} · {d.room}
                <br />
                {d.time}
              </p>
              {d.instructions && <p>{d.instructions}</p>}
              <p>
                Demo total · <strong>{money(subtotal + fee)}</strong>
              </p>
              <button className="button" onClick={place}>
                Place demo order <ArrowRight size={18} />
              </button>
              <p className="demo-note">
                No real payment. No personal data transmitted.
              </p>
            </section>
          )}
        </div>
        <aside className="order-summary">
          <p className="eyebrow">Your everyday goodness</p>
          <h2>Order summary</h2>
          <div className="summary-line">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          <div className="summary-line">
            <span>Campus delivery</span>
            <span>{fee ? money(fee) : "Free"}</span>
          </div>
          <p className="shipping-message">
            {fee
              ? `${money(60 - subtotal)} away from free delivery.`
              : "A little extra goodness. Delivery is on us."}
          </p>
          <div className="summary-line total">
            <span>Total</span>
            <strong>{money(subtotal + fee)}</strong>
          </div>
          <span className="currency-note">All prices in CNY</span>
          <a href="#delivery-form" className="button">
            Delivery details <ArrowRight size={17} />
          </a>
          <p className="demo-note">
            This is a demonstration checkout. No payment or actual delivery is
            involved.
          </p>
        </aside>
      </div>
    </section>
  );
}
