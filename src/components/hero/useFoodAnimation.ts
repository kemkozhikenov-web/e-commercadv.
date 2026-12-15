import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { HeroProduct } from "../../data/heroProducts";

gsap.registerPlugin(useGSAP);
export type FoodState = "assembled" | "expanding" | "expanded" | "assembling";

export function useFoodAnimation(
  product: HeroProduct,
  expanded: boolean,
  reduced: boolean,
  onState: (state: FoodState) => void,
) {
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const select = gsap.utils.selector(stage);
      const animation = gsap.timeline({
        paused: true,
        onComplete: () => onState("expanded"),
        onReverseComplete: () => onState("assembled"),
      });
      timeline.current = animation;
      animation
        .to(
          select(".showcase-vessel"),
          {
            top: product.id === "salmon-bowl" ? "76%" : "79%",
            duration: 0.92,
            ease: "power3.inOut",
          },
          0,
        )
        .to(
          select(".showcase-vessel-motion"),
          {
            scale: product.id === "salmon-bowl" ? 0.6 : 0.48,
            duration: 0.92,
            ease: "power3.inOut",
          },
          0,
        )
        .to(select(".showcase-base"), { opacity: 1, duration: 0.24 }, 0.31)
        .to(
          select(".showcase-assembled"),
          { opacity: 0, duration: 0.24 },
          0.31,
        );

      animation.to(
        select(".showcase-shadow"),
        {
          top: "95%",
          width: "40%",
          duration: 0.92,
          ease: "power3.inOut",
        },
        0,
      );
      product.ingredients.forEach((item) => {
        animation.fromTo(
          select(`[data-ingredient="${item.id}"]`),
          {
            left: `${item.origin[0]}%`,
            top: `${item.origin[1]}%`,
            opacity: 0,
          },
          {
            left: `${item.destination[0]}%`,
            top: `${item.destination[1]}%`,
            opacity: 1,
            duration: 0.8,
            ease: "power3.inOut",
          },
          0.08 + item.delay,
        );
        animation.fromTo(
          select(`[data-ingredient="${item.id}"] .showcase-ingredient-hit`),
          { scale: item.initialScale, rotation: item.initialRotation },
          {
            scale: item.expandedScale,
            rotation: item.rotation,
            duration: 0.8,
            ease: "power3.inOut",
          },
          0.08 + item.delay,
        );
      });
      return () => {
        timeline.current = null;
      };
    },
    { scope: stage, dependencies: [product], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const animation = timeline.current;
      if (!animation) return;
      if (reduced || (!expanded && animation.progress() === 0)) {
        animation.progress(expanded ? 1 : 0, true).pause();
        onState(expanded ? "expanded" : "assembled");
      } else {
        onState(expanded ? "expanding" : "assembling");
        if (expanded) animation.timeScale(1).play();
        else animation.timeScale(1.28).reverse();
      }
    },
    { scope: stage, dependencies: [expanded, reduced, onState] },
  );

  return stage;
}
