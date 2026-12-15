import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
} from "motion/react";
import { heroProducts } from "../../data/heroProducts";
import { ExplodedFood } from "./ExplodedFood";
import type { FoodState } from "./useFoodAnimation";
import "./HeroShowcase.css";

export default function HeroShowcase() {
  const reduced = Boolean(useReducedMotion());
  const [viewport, embla] = useEmblaCarousel({
    loop: true,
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
        aria-label="Featured food showcase"
        style={{ backgroundColor: product.tint }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && expanded) {
            setExpanded(false);
          }
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div className="showcase-shell">
          <div className="showcase-content">
            <p className="eyebrow">Made for student life in Shanghai</p>
            <h1>
              {"Fresh food.|Better student life.".split("|").map((line, i) => (
                <span className="showcase-heading-line" key={line}>
                  {line.split(" ").map((word, n) => (
                    <m.span
                      key={word}
                      initial={reduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.43, delay: i * 0.1 + n * 0.06 }}
                    >
                      {word}{" "}
                    </m.span>
                  ))}
                </span>
              ))}
            </h1>
            <m.p
              className="showcase-description"
              initial={reduced ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: reduced ? 0 : 0.18 }}
            >
              Nutritious meals, fresh ingredients and everyday essentials
              delivered to your campus.
            </m.p>
            <a href="#shop" className="button">
              Explore menu <ArrowRight size={18} />
            </a>
          </div>
          <div className="showcase-display">
            <div className="showcase-viewport" ref={viewport}>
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
            <div className="showcase-caption">
              <div className="showcase-product-copy">
                <AnimatePresence
                  initial={false}
                  mode={reduced ? "sync" : "wait"}
                >
                  <m.div
                    key={product.id}
                    initial={{ opacity: reduced ? 1 : 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: reduced ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.2 }}
                  >
                    <p className="showcase-category">{product.category}</p>
                    <h2>
                      {product.link ? (
                        <Link to={product.link}>
                          {product.name} <ArrowUpRight size={15} />
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h2>
                    <p className="showcase-product-description">
                      {product.description}
                    </p>
                  </m.div>
                </AnimatePresence>
                <span className="showcase-sr" role="status">
                  {product.name}, slide {index + 1} of {heroProducts.length}
                </span>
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
                  <ArrowLeft size={17} />
                </button>
                {heroProducts.map((slide, i) => (
                  <button
                    type="button"
                    className="showcase-dot"
                    key={slide.id}
                    aria-label={`Show ${slide.name}`}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => go(i)}
                  />
                ))}
                <button
                  type="button"
                  aria-label="Next dish"
                  onClick={() => step(1)}
                >
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
