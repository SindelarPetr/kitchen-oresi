import { useRef, useState } from "react";
import { Tabs } from "./Tabs";
import { SelectionHeader } from "./SelectionHeader";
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

export const MobileSheet = () => {
  const [tab, setTab] = useState("finishes");
  const [expanded, setExpanded] = useState(false);
  const startY = useRef(0);

  return (
    <aside className={`mobile-sheet${expanded ? " mobile-sheet--expanded" : ""}`}>
      <div
        className="sheet-handle"
        onPointerDown={(e) => {
          startY.current = e.clientY;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          const dy = e.clientY - startY.current;
          if (dy < -40) setExpanded(true);
          if (dy > 40) setExpanded(false);
        }}
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="handle-bar" />
      </div>
      <SelectionHeader />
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
    </aside>
  );
};
