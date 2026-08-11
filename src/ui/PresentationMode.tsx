import { useEffect, useState } from "react";
import { useKitchen } from "../state/useKitchen";
import { useDevice } from "../platform/useDevice";

export const PresentationMode = () => {
  const presentation = useKitchen((s) => s.presentation);
  const setPresentation = useKitchen((s) => s.setPresentation);
  const setAutoOrbit = useKitchen((s) => s.setAutoOrbit);
  const { isNarrow } = useDevice();
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (!presentation) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPresentation(false);
        setAutoOrbit(false);
      }
    };
    window.addEventListener("keydown", onKey);

    if (isNarrow && window.matchMedia("(orientation: portrait)").matches) {
      setHint(true);
    }

    document.documentElement.requestFullscreen?.().catch(() => undefined);

    return () => {
      window.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => undefined);
      }
    };
  }, [presentation, isNarrow, setPresentation, setAutoOrbit]);

  if (!presentation) return null;

  return (
    <div className="presentation-bar">
      {hint && (
        <div className="orient-hint">
          Rotate to landscape for the best view
          <button type="button" className="btn btn-sm" onClick={() => setHint(false)}>
            Dismiss
          </button>
        </div>
      )}
      <button
        type="button"
        className="btn"
        onClick={() => {
          setPresentation(false);
          setAutoOrbit(false);
        }}
      >
        Exit presentation
      </button>
    </div>
  );
};
