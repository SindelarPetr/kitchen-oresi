import { useEffect, useRef, useState, type PointerEvent } from "react";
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

/** Ignore the ghost click that lands on newly revealed swatches after opening. */
const OPEN_CLICK_GUARD_MS = 450;

export const MobileSheet = () => {
  const [tab, setTab] = useState("finishes");
  const [size, setSize] = useState<SheetSize>("peek");
  const [clickGuard, setClickGuard] = useState(false);
  const sizeRef = useRef<SheetSize>(size);
  const startY = useRef(0);
  const guardTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  sizeRef.current = size;

  useEffect(
    () => () => {
      if (guardTimer.current) clearTimeout(guardTimer.current);
    },
    [],
  );

  const armClickGuard = () => {
    setClickGuard(true);
    if (guardTimer.current) clearTimeout(guardTimer.current);
    guardTimer.current = setTimeout(() => {
      setClickGuard(false);
      guardTimer.current = null;
    }, OPEN_CLICK_GUARD_MS);
  };

  const onHandlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    startY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onHandlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    // Stop the browser from synthesizing a click on content under the finger
    e.preventDefault();
    const dy = e.clientY - startY.current;
    const prev = sizeRef.current;
    let next: SheetSize = prev;
    if (dy < -40) next = prev === "peek" ? "open" : "expanded";
    else if (dy > 40) next = prev === "expanded" ? "open" : "peek";
    else if (prev === "peek") next = "open";
    else if (prev === "open") next = "peek";
    else next = "open";

    if (prev === "peek" && next !== "peek") armClickGuard();
    setSize(next);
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
        onClick={(e) => e.preventDefault()}
      >
        Menu
      </button>
      {size !== "peek" && (
        <div
          className={`mobile-sheet-body${clickGuard ? " mobile-sheet-body--guard" : ""}`}
        >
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
        </div>
      )}
    </aside>
  );
};
