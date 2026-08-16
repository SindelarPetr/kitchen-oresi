import { useEffect, useRef } from "react";
import { destinationById } from "./menuModel";
import { SelectionBar } from "./SelectionBar";
import type { MenuTabId } from "../../layout/types";

type Props = {
  tab: MenuTabId;
};

export const MenuBody = ({ tab }: Props) => {
  const dest = destinationById(tab);
  const Panel = dest.Component;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
  }, [tab]);

  return (
    <div className="menu-body">
      <div
        ref={scrollRef}
        className="menu-scroll"
        role="tabpanel"
        id={`menu-panel-${tab}`}
        aria-labelledby={`menu-tab-${tab}`}
      >
        <SelectionBar />
        <Panel />
      </div>
    </div>
  );
};
