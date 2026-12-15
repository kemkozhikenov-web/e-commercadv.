import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";

export function HeroAtmosphere({
  hero,
  enabled,
}: {
  hero: RefObject<HTMLElement | null>;
  enabled: boolean;
}) {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = hero.current;
    const blob = cursor.current;
    if (!section || !blob || !enabled) return;
    const pointer = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 761px)",
    );
    const x = gsap.quickTo(blob, "x", { duration: 0.26, ease: "power3.out" });
    const y = gsap.quickTo(blob, "y", { duration: 0.26, ease: "power3.out" });
    function hide() {
      blob!.dataset.visible = "false";
    }
    function move(event: PointerEvent) {
      if (!pointer.matches || event.pointerType !== "mouse") return hide();
      const bounds = section!.getBoundingClientRect();
      const left = event.clientX - bounds.left;
      const top = event.clientY - bounds.top;
      if (blob!.dataset.visible === "true") {
        x(left);
        y(top);
      } else {
        gsap.set(blob, { x: left, y: top });
        blob!.dataset.visible = "true";
      }
      blob!.dataset.overControl = String(
        event.target instanceof Element && !!event.target.closest("button, a"),
      );
    }
    section.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    pointer.addEventListener("change", hide);
    return () => {
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      pointer.removeEventListener("change", hide);
      x.tween.kill();
      y.tween.kill();
      hide();
    };
  }, [enabled, hero]);

  return (
    <div className="showcase-atmosphere" aria-hidden="true">
      <div className="showcase-beam" />
      <div className="showcase-dappled" />
      <div ref={cursor} className="showcase-cursor" data-visible="false">
        <span />
      </div>
    </div>
  );
}
