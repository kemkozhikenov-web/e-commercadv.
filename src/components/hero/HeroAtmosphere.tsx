import { useEffect, useState, type RefObject } from "react";

import { GyroscopeCursor } from "./GyroscopeCursor";

export function HeroAtmosphere({
  hero,
  enabled,
}: {
  hero: RefObject<HTMLElement | null>;
  enabled: boolean;
}) {
  const [finePointer, setFinePointer] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 761px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setFinePointer(media.matches);
    const visibility = () => setPageVisible(!document.hidden);
    update();
    visibility();
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <>
      <div className="showcase-atmosphere" aria-hidden="true">
        <div className="showcase-beam" />
        <div className="showcase-dappled" />
      </div>
      {enabled && finePointer && pageVisible && <GyroscopeCursor hero={hero} />}
    </>
  );
}
