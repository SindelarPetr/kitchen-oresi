import { useState } from "react";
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
  { id: "aids", label: "Aids" },
  { id: "view", label: "View" },
];

export const DesktopPanel = () => {
  const [tab, setTab] = useState("finishes");

  return (
    <aside className="desktop-panel">
      <SelectionHeader />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div className="panel-scroll">
        {tab === "layouts" && <LayoutPicker />}
        {tab === "finishes" && <FinishPicker />}
        {tab === "fittings" && <FittingsPanel />}
        {tab === "aids" && <AidsPanel />}
        {tab === "view" && <ViewControls />}
      </div>
    </aside>
  );
};
