import { useEffect, useRef, type RefObject } from "react";
import { Navigation2 } from "lucide-react";

export function GyroscopeCursor({
  hero,
}: {
  hero: RefObject<HTMLElement | null>;
}) {
  const cursor = useRef<HTMLDivElement>(null);
  const ripple = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = hero.current;
    const element = cursor.current;
    if (!section || !element) return;
    let frame = 0;
    let lastTime = 0;
    let movedAt = 0;
    let previous: { x: number; y: number } | null = null;
    let angle = -45;
    let targetAngle = -45;
    let velocity = 0;
    let speed = 0;
    let pressed = false;
    let hovering = false;

    function draw(now: number) {
      frame = 0;
      const delta = Math.min((now - lastTime) / 1000 || 1 / 60, 1 / 30);
      lastTime = now;
      if (now - movedAt > 450) targetAngle = -45;
      const distance = ((targetAngle - angle + 540) % 360) - 180;
      velocity += (distance * 220 - velocity * 24) * delta;
      angle = (((angle + velocity * delta) % 360) + 360) % 360;
      speed *= Math.exp(-10 * delta);
      const scale = pressed ? 0.9 : hovering ? 1.12 : 1;
      element!.style.setProperty("--gyro-angle", angle + "deg");
      element!.style.setProperty("--gyro-scale", String(scale));
      element!.style.setProperty(
        "--gyro-stretch",
        String(1 + Math.min(speed / 130, 0.12)),
      );
      if (
        now - movedAt < 500 ||
        Math.abs(distance) > 0.15 ||
        Math.abs(velocity) > 0.2
      ) {
        frame = requestAnimationFrame(draw);
      }
    }
    function wake() {
      if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }
    function hide() {
      element!.dataset.visible = "false";
      delete section!.dataset.gyroscope;
      previous = null;
      pressed = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }
    function move(event: PointerEvent) {
      const target = event.target instanceof Element ? event.target : null;
      if (
        event.pointerType !== "mouse" ||
        target?.closest(
          "input, textarea, select, [contenteditable], [data-cursor='native']",
        )
      ) {
        hide();
        return;
      }
      const bounds = section!.getBoundingClientRect();
      const point = {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      };
      if (previous) {
        const dx = point.x - previous.x;
        const dy = point.y - previous.y;
        const length = Math.hypot(dx, dy);
        if (length > 1.2) {
          targetAngle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
          speed = Math.min(30, length);
        }
      } else {
        angle = -45;
        velocity = 0;
        targetAngle = -45;
      }
      previous = point;
      movedAt = performance.now();
      hovering = !!target?.closest("a, button, summary, [role='button']");
      element!.style.left = point.x + "px";
      element!.style.top = point.y + "px";
      element!.dataset.visible = "true";
      section!.dataset.gyroscope = "true";
      wake();
    }
    function down(event: PointerEvent) {
      if (event.pointerType !== "mouse" || element!.dataset.visible !== "true")
        return;
      pressed = true;
      const ring = ripple.current;
      if (ring) {
        ring.getAnimations().forEach((animation) => animation.cancel());
        ring.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.3)", opacity: 0.45 },
            { transform: "translate(-50%, -50%) scale(1.5)", opacity: 0 },
          ],
          { duration: 400, easing: "ease-out" },
        );
      }
      wake();
    }
    function up() {
      pressed = false;
      wake();
    }
    function visibility() {
      if (document.hidden) hide();
    }

    section.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerleave", hide);
    section.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      hide();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", hide);
      section.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [hero]);

  return (
    <div
      ref={cursor}
      className="gyroscope-cursor"
      data-visible="false"
      aria-hidden="true"
    >
      <span ref={ripple} className="gyroscope-ripple" />
      <span className="gyroscope-heading">
        <Navigation2 size={24} strokeWidth={1.4} />
      </span>
    </div>
  );
}
