import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

const formatters = {
  integer: new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
    useGrouping: false,
  }),
  grouped: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
  decimal: new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    useGrouping: false,
  }),
};

export function CountUp({
  value,
  format = "integer",
  from,
}: {
  value: number;
  format?: keyof typeof formatters;
  from?: number;
}) {
  const reduced = useReducedMotion();
  const visible = useRef<HTMLSpanElement>(null);
  const initial = useRef(reduced ? value : (from ?? value));
  const shown = useRef(initial.current);
  const inView = useInView(visible, { initial: true });
  const formatter = formatters[format];
  const finalText = formatter.format(value);

  useEffect(() => {
    const node = visible.current;
    if (!node) return;
    function render(number: number) {
      shown.current = number;
      const text = formatter.format(number);
      if (node!.textContent !== text) node!.textContent = text;
    }
    if (reduced || !inView || shown.current === value) {
      render(value);
      return;
    }
    const animation = animate(shown.current, value, {
      duration: 0.5,
      ease: "easeOut",
      onUpdate: render,
      onComplete: () => render(value),
    });
    return () => animation.stop();
  }, [formatter, inView, reduced, value]);

  return (
    <span className="count-up" data-final={finalText}>
      <span className="count-up-value" ref={visible} aria-hidden="true">
        {formatter.format(initial.current)}
      </span>
      <span className="count-up-reader">{finalText}</span>
    </span>
  );
}
