import { useEffect, useRef, useState } from "react";
import { MousePointer2, Minus } from "lucide-react";
import gsap from "gsap";
import type { HeroProduct } from "../../data/heroProducts";
import { useFoodAnimation, type FoodState } from "./useFoodAnimation";
import { FloatingIngredient } from "./FloatingIngredient";

export function ExplodedFood({
  product,
  active,
  expanded,
  toggle,
  reduced,
  onState,
}: {
  product: HeroProduct;
  active: boolean;
  expanded: boolean;
  toggle: () => void;
  reduced: boolean;
  onState: (state: FoodState) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState<FoodState>("assembled");
  const stage = useFoodAnimation(product, expanded, reduced, setPhase);
  const floating = active && phase === "expanded";
  const parallax = useRef<
    { depth: number; x: gsap.QuickToFunc; y: gsap.QuickToFunc }[]
  >([]);
  useEffect(() => {
    if (!floating || reduced || !stage.current) return;
    const targets =
      stage.current.querySelectorAll<HTMLElement>(".showcase-parallax");
    const settings = { duration: 0.35, ease: "power2.out" };
    parallax.current = Array.from(targets, (layer) => ({
      depth: Number(layer.dataset.depth),
      x: gsap.quickTo(layer, "x", settings),
      y: gsap.quickTo(layer, "y", settings),
    }));
    return () => {
      parallax.current.forEach((layer) => {
        layer.x.tween.kill();
        layer.y.tween.kill();
      });
      parallax.current = [];
      gsap.set(targets, { clearProps: "transform" });
    };
  }, [floating, reduced, stage]);
  useEffect(() => {
    if (active) onState(phase);
  }, [active, phase, onState]);
  function moveLayers(x: number, y: number) {
    parallax.current.forEach((layer) => {
      layer.x(x * layer.depth * 3);
      layer.y(y * layer.depth * 2);
    });
  }
  function activate() {
    if (!expanded) setLoaded(true);
    toggle();
  }

  return (
    <div className="showcase-slide-inner">
      <div
        className="showcase-stage"
        data-state={phase}
        ref={stage}
        onPointerLeave={() => moveLayers(0, 0)}
        onPointerMove={(event) => {
          if (!floating || reduced || event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          moveLayers(x, y);
        }}
      >
        <span className="showcase-shadow" />
        <button
          type="button"
          tabIndex={-1}
          className="showcase-vessel"
          style={{ width: `${product.width}%` }}
          aria-label={
            expanded ? `Assemble ${product.name}` : `Explore ${product.name}`
          }
          aria-expanded={expanded}
          onClick={activate}
          data-product={product.id}
        >
          <img
            className="showcase-assembled"
            src={product.image}
            alt={product.name}
            fetchPriority={product.id === "salmon-bowl" ? "high" : "auto"}
            draggable={false}
          />
          <span className="showcase-base" aria-hidden="true">
            {loaded && <img src={product.base} alt="" draggable={false} />}
          </span>
        </button>
        {product.ingredients.map((item) => (
          <FloatingIngredient
            key={item.id}
            item={item}
            interactive={floating}
            reduced={reduced}
            load={loaded}
          />
        ))}
      </div>
      <button
        type="button"
        className="showcase-hint"
        onPointerEnter={() => setLoaded(true)}
        onFocus={() => setLoaded(true)}
        onClick={activate}
        aria-expanded={expanded}
        onKeyDown={(event) => {
          if (event.key === "Escape" && expanded) activate();
        }}
      >
        {expanded ? <Minus size={15} /> : <MousePointer2 size={15} />}
        {expanded ? "Assemble dish" : "Discover what's inside"}
      </button>
    </div>
  );
}
