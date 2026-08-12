import { useRef, useState, type PointerEvent } from "react";
import { Tabs } from "./Tabs";
import { FinishPicker } from "./sections/FinishPicker";
import { FittingsPanel } from "./sections/FittingsPanel";
import { AidsPanel } from "./sections/AidsPanel";
import { ViewControls } from "./sections/ViewControls";
import { LayoutPicker } from "./sections/LayoutPicker";

const TABS = [
  { id: "layouts", label: "Layouts" },
  { id: "finishes", label: "Finishes" },
  { id: "fittings", label: "Fittings" },
  { id: "view", label: "View" },
];

/** Peek = handle only; open = mid sheet; expanded = tall sheet. */
type SheetSize = "peek" | "open" | "expanded";

export const MobileSheet = () => {
  const [tab, setTab] = useState("finishes");
  const [size, setSize] = useState<SheetSize>("peek");
  const startY = useRef(0);

  const onHandlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    startY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onHandlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const dy = e.clientY - startY.current;
    if (dy < -40) {
      setSize((s) => (s === "peek" ? "open" : "expanded"));
      return;
    }
    if (dy > 40) {
      setSize((s) => (s === "expanded" ? "open" : "peek"));
      return;
    }
    // Tap: step up from peek, otherwise step down toward peek
    setSize((s) => {
      if (s === "peek") return "open";
      if (s === "open") return "peek";
      return "open";
    });
  };

  const sheetClass =
    size === "peek"
      ? "mobile-sheet mobile-sheet--peek"
      : size === "expanded"
        ? "mobile-sheet mobile-sheet--expanded"
        : "mobile-sheet";

  return (
    <aside className={sheetClass}>
      <button
        type="button"
        className="sheet-handle"
        aria-label={size === "peek" ? "Show menu" : "Hide menu"}
        aria-expanded={size !== "peek"}
        onPointerDown={onHandlePointerDown}
        onPointerUp={onHandlePointerUp}
      >
        <span className="handle-bar" aria-hidden />
      </button>
      {size !== "peek" && (
        <>
          <Tabs tabs={TABS} active={tab} onChange={setTab} />
          <div className="panel-scroll">
            {tab === "layouts" && <LayoutPicker />}
            {tab === "finishes" && <FinishPicker />}
            {tab === "fittings" && <FittingsPanel />}
            {tab === "view" && (
              <>
                <ViewControls />
                <AidsPanel compact />
              </>
            )}
          </div>
        </>
      )}
    </aside>
  );
};
