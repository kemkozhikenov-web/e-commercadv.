import { lazy, Suspense, useEffect, useState, type RefObject } from "react";

const BlobCursor = lazy(() => import("../reactbits/BlobCursor"));

export function HeroAtmosphere({
  hero,
  enabled,
  theme,
}: {
  hero: RefObject<HTMLElement | null>;
  enabled: boolean;
  theme: "olive" | "rose";
}) {
  const [finePointer, setFinePointer] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [pointerInside, setPointerInside] = useState(false);
  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 761px)",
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
  useEffect(() => {
    const section = hero.current;
    if (!section) return;
    const enter = () => setPointerInside(true);
    const leave = () => setPointerInside(false);
    section.addEventListener("pointerenter", enter);
    section.addEventListener("pointerleave", leave);
    return () => {
      section.removeEventListener("pointerenter", enter);
      section.removeEventListener("pointerleave", leave);
    };
  }, [hero]);

  return (
    <>
      <div className="showcase-atmosphere" aria-hidden="true">
        <div className="showcase-beam" />
        <div className="showcase-dappled" />
      </div>
      {enabled && finePointer && pageVisible && pointerInside && (
        <div className="hero-blob-overlay" aria-hidden="true">
          <Suspense fallback={null}>
            <BlobCursor
              material="ink"
              color={theme === "rose" ? "#B96973" : "#626D57"}
              size={38}
              trail={6}
              morph={0}
              morphSpeed={0.2}
              lag={0.4}
              goo={0.8}
              stretch={0.3}
              wobble={0.25}
              splash={false}
              shadow={false}
              hideCursor={false}
              style={{ opacity: 0.48 }}
            />
          </Suspense>
        </div>
      )}
    </>
  );
}
