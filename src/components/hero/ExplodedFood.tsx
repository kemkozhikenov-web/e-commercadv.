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
  const [assets, setAssets] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const assetRequest = useRef<Promise<void> | null>(null);
  const hint = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const loaded = assets === "ready";
  const [phase, setPhase] = useState<FoodState>("assembled");
  const stage = useFoodAnimation(
    product,
    expanded && loaded,
    reduced,
    setPhase,
  );
  const floating = active && expanded && phase === "expanded";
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
  function prepareAssets() {
    if (loaded || assetRequest.current) return;
    setAssets("loading");
    const sources = [
      product.base,
      ...product.ingredients.map((item) => item.image),
    ];
    assetRequest.current = Promise.all(
      sources.map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
      }),
    )
      .then(
        () => setAssets("ready"),
        () => setAssets("error"),
      )
      .finally(() => {
        assetRequest.current = null;
      });
  }

  useEffect(() => {
    if (floating) return;
    setSelected(null);
  }, [floating]);

  function activate() {
    if (!expanded || assets === "error") prepareAssets();
    if (!(expanded && assets === "error")) toggle();
  }

  return (
    <div className="showcase-slide-inner">
      <div
        className="showcase-stage"
        data-state={phase}
        ref={stage}
        aria-busy={expanded && assets === "loading"}
        onKeyDown={(event) => {
          if (event.key === "Escape" && expanded) hint.current?.focus();
        }}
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
            expanded && loaded
              ? `Assemble ${product.name}`
              : `Explore ${product.name}`
          }
          aria-expanded={expanded && loaded}
          onClick={activate}
          data-product={product.id}
        >
          <span className="showcase-vessel-motion">
            <img
              className="showcase-assembled"
              src={product.detailImage}
              srcSet={`${product.image} ${product.id === "salmon-bowl" ? 350 : 280}w, ${product.detailImage} ${product.imageSize[0]}w`}
              sizes={
                product.id === "salmon-bowl"
                  ? "(max-width: 760px) 74vw, 46vw"
                  : "(max-width: 760px) 41vw, 25vw"
              }
              width={product.imageSize[0]}
              height={product.imageSize[1]}
              alt={product.name}
              fetchPriority={product.id === "salmon-bowl" ? "high" : "auto"}
              loading={active ? "eager" : "lazy"}
              draggable={false}
            />
            <span className="showcase-base" aria-hidden="true">
              {loaded && <img src={product.base} alt="" draggable={false} />}
            </span>
          </span>
        </button>
        {product.ingredients.map((item) => (
          <FloatingIngredient
            key={item.id}
            item={item}
            interactive={floating}
            reduced={reduced}
            load={loaded}
            selected={selected === item.id}
            onSelect={() =>
              setSelected((current) => (current === item.id ? null : item.id))
            }
          />
        ))}
      </div>
      <button
        type="button"
        className="showcase-hint"
        ref={hint}
        onPointerEnter={() => {
          if (assets === "idle") prepareAssets();
        }}
        onFocus={() => {
          if (assets === "idle") prepareAssets();
        }}
        onClick={activate}
        aria-expanded={expanded && loaded}
      >
        <span className="showcase-hint-icon">
          {expanded && loaded ? (
            <Minus size={17} />
          ) : (
            <MousePointer2 size={17} />
          )}
        </span>
        {expanded && assets === "loading"
          ? "Preparing ingredients…"
          : expanded && assets === "error"
            ? "Retry ingredients"
            : expanded
              ? "Assemble dish"
              : "Explore ingredients"}
      </button>
      <span className="showcase-sr" role="status">
        {expanded && assets === "error"
          ? "Ingredient images could not load. Select Retry ingredients to try again."
          : ""}
      </span>
    </div>
  );
}
