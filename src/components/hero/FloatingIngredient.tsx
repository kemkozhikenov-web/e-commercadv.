import { useEffect, useState, type CSSProperties } from "react";
import { m, useMotionValue, useSpring } from "motion/react";
import type { Ingredient } from "../../data/heroProducts";

export function FloatingIngredient({
  item,
  interactive,
  reduced,
  load,
  selected,
  onSelect,
}: {
  item: Ingredient;
  interactive: boolean;
  reduced: boolean;
  load: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 210, damping: 25 });
  const springY = useSpring(y, { stiffness: 210, damping: 25 });
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  useEffect(() => {
    if (!interactive || reduced) {
      x.set(0);
      y.set(0);
    }
    if (!interactive) {
      setHovered(false);
      setFocused(false);
    }
  }, [interactive, reduced, x, y]);

  const labelled = interactive && (hovered || selected || focused);
  return (
    <div
      className="showcase-ingredient"
      data-ingredient={item.id}
      style={{ width: `${item.width}%`, zIndex: labelled ? 15 : item.depth }}
    >
      <button
        type="button"
        className="showcase-ingredient-hit"
        disabled={!interactive}
        aria-label={item.name}
        aria-pressed={selected}
        onFocus={(event) =>
          setFocused(event.currentTarget.matches(":focus-visible"))
        }
        onBlur={() => setFocused(false)}
        onClick={onSelect}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
          reset();
        }}
        onPointerMove={(event) => {
          if (reduced || event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          x.set(
            (((event.clientX - bounds.left) / bounds.width) * 2 - 1) *
              item.hover,
          );
          y.set(
            (((event.clientY - bounds.top) / bounds.height) * 2 - 1) *
              item.hover,
          );
        }}
      >
        <span
          className="showcase-float"
          style={
            {
              "--float-y": `-${item.amplitude}px`,
              "--float-x": `${item.amplitude / 2}px`,
              "--float-duration": `${item.period}s`,
              "--float-phase": `-${item.phase}s`,
            } as CSSProperties
          }
        >
          <span className="showcase-parallax" data-depth={item.depth}>
            <m.span
              className="showcase-magnet"
              style={{ x: springX, y: springY }}
              animate={{
                scale: hovered && !reduced ? 1.07 : 1,
                rotate: hovered && !reduced ? 2 : 0,
              }}
              transition={{ duration: 0.25 }}
            >
              {load && <img src={item.image} alt="" draggable={false} />}
            </m.span>
          </span>
        </span>
        {labelled && <span className="showcase-label">{item.name}</span>}
      </button>
    </div>
  );
}
