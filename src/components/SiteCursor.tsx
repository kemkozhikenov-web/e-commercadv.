import { useEffect, useState, type RefObject } from "react";
import { GyroscopeCursor } from "./hero/GyroscopeCursor";
import "./SiteCursor.css";

export function SiteCursor({
  scope,
}: {
  scope: RefObject<HTMLElement | null>;
}) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 761px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setEnabled(media.matches && !document.hidden);
    update();
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return enabled ? <GyroscopeCursor scope={scope} /> : null;
}
