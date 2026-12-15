import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react";
import { heroProducts } from "../../data/heroProducts";
import { HeroAtmosphere } from "./HeroAtmosphere";
import { ExplodedFood } from "./ExplodedFood";
import type { FoodState } from "./useFoodAnimation";
import "./HeroShowcase.css";

export default function HeroShowcase() {
  const reduced = Boolean(useReducedMotion());
  const hero = useRef<HTMLElement>(null);
  const swipe = useRef<[number, number] | null>(null);
  const [visible, setVisible] = useState(false);
  const [viewport, embla] = useEmblaCarousel({
    axis: "y",
    loop: true,
    watchDrag: false,
    duration: reduced ? 0 : 31,
    watchFocus: false,
  });
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [phase, setPhase] = useState<FoodState>("assembled");
  const pending = useRef<number | null>(null);
  const product = heroProducts[index];
  const reportPhase = useCallback((value: FoodState) => setPhase(value), []);

  useEffect(() => {
    if (!hero.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!embla) return;
    function select() {
      if (!embla) return;
      const next = embla.selectedScrollSnap();
      if (next !== index) {
        pending.current = null;
        setExpanded(false);
        setIndex(next);
      }
    }
    embla.on("select", select);
    return () => {
      embla.off("select", select);
    };
  }, [embla, index]);

  useEffect(() => {
    if (
      !expanded &&
      phase === "assembled" &&
      pending.current !== null &&
      embla
    ) {
      const next = pending.current;
      pending.current = null;
      embla.scrollTo(next, reduced);
    }
  }, [expanded, phase, embla, reduced]);

  function go(next: number) {
    if (next === index) {
      pending.current = null;
      return;
    }
    if (expanded || phase !== "assembled") {
      pending.current = next;
      setExpanded(false);
    } else embla?.scrollTo(next, reduced);
  }
  function toggle() {
    pending.current = null;
    setExpanded((value) => !value);
  }
  function step(delta: number) {
    go((index + delta + heroProducts.length) % heroProducts.length);
  }

  return (
    <LazyMotion features={domAnimation}>
      <section
        className="food-showcase"
        ref={hero}
        data-theme={product.theme}
        data-in-view={visible}
        aria-label="Featured food showcase"

        onKeyDown={(event) => {
          if (event.key === "Escape" && expanded) {
            setExpanded(false);
          }
          if (
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
              event.key,
            )
          ) {
            event.preventDefault();
            step(event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1);
          }
        }}
      >
        <HeroAtmosphere
          hero={hero}
          enabled={visible && !reduced}
          theme={product.theme}
        />
        <div className="showcase-shell">
          <div className="showcase-content">
            <m.h1
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.45 }}
            >
              Simply
              <br />
              good food.
            </m.h1>
            <p className="showcase-description">
              Freshly made. Naturally balanced.
            </p>
            <a href="#shop" className="button">
              Explore Menu <ArrowRight size={18} />
            </a>
          </div>
          <div className="showcase-display">
            <div
              className="showcase-viewport"
              ref={viewport}
              onTouchStart={(event) => {
                const point = event.touches[0];
                swipe.current =
                  event.touches.length === 1
                    ? [point.clientX, point.clientY]
                    : null;
              }}
              onTouchCancel={() => {
                swipe.current = null;
              }}
              onTouchEnd={(event) => {
                const start = swipe.current;
                swipe.current = null;
                if (!start) return;
                const point = event.changedTouches[0];
                const x = point.clientX - start[0];
                const y = point.clientY - start[1];
                if (Math.abs(x) > 45 && Math.abs(x) > 1.4 * Math.abs(y))
                  step(x < 0 ? 1 : -1);
              }}
            >
              <div className="showcase-track">
                {heroProducts.map((slide, position) => (
                  <div
                    className="showcase-slide"
                    key={slide.id}
                    aria-hidden={position !== index}
                    inert={position !== index}
                  >
                    <ExplodedFood
                      product={slide}
                      active={position === index}
                      expanded={position === index && expanded}
                      toggle={toggle}
                      reduced={reduced}
                      onState={reportPhase}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="showcase-caption">
            <div
              className="showcase-progress"
              role="group"
              aria-label="Choose a dish"
            >
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(heroProducts.length).padStart(2, "0")}
              </span>
              <div
                className="showcase-progress-track"
                style={
                  {
                    "--progress": `${((index + 1) / heroProducts.length) * 100}%`,
                  } as React.CSSProperties
                }
              >
                {heroProducts.map((slide, position) => (
                  <button
                    type="button"
                    key={slide.id}
                    aria-label={`Show ${slide.name}`}
                    aria-current={position === index ? "true" : undefined}
                    onClick={() => go(position)}
                  />
                ))}
              </div>
            </div>
            <div className="showcase-product-copy">
              <AnimatePresence initial={false} mode={reduced ? "sync" : "wait"}>
                <m.div
                  key={product.id}
                  initial={{ opacity: reduced ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.16 }}
                >
                  <h2>
                    {product.link ? (
                      <Link to={product.link}>
                        {product.name} <ArrowUpRight size={14} />
                      </Link>
                    ) : (
                      product.name
                    )}
                  </h2>
                </m.div>
              </AnimatePresence>
              <span className="showcase-sr" role="status">
                {product.name}, slide {index + 1} of {heroProducts.length}
              </span>
            </div>
          </div>
          <div
            className="showcase-navigation"
            role="group"
            aria-label="Featured dishes"
          >
            <button
              type="button"
              aria-label="Previous dish"
              onClick={() => step(-1)}
            >
              <ArrowUp size={17} />
            </button>
            <button
              type="button"
              aria-label="Next dish"
              onClick={() => step(1)}
            >
              <ArrowDown size={17} />
            </button>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
