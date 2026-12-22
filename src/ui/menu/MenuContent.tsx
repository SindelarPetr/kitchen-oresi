import { useEffect, useRef, useState } from "react";
import { requestScreenshot } from "../../scene/useScreenshot";
import { useKitchen } from "../../state/useKitchen";
import { Icon } from "./Icon";
import { SelectionCard } from "./SelectionCard";
import { TABS } from "./tabs";

/** Header, details of the selected thing, and the panel of the active tab. */
export const MenuContent = ({ onClose }: { onClose: () => void }) => {
  const menuTab = useKitchen((s) => s.menuTab);
  const resetToDefaults = useKitchen((s) => s.resetToDefaults);
  const [confirmReset, setConfirmReset] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const { id, label, Panel } = TABS.find((t) => t.id === menuTab) ?? TABS[0];

  useEffect(() => {
    scroll.current?.scrollTo(0, 0);
    setConfirmReset(false);
  }, [id]);

  return (
    <>
      <header className="menu-header">
        <h2 className="menu-header-title">{confirmReset ? "Reset everything?" : label}</h2>
        {confirmReset ? (
          <>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => {
                resetToDefaults();
                setConfirmReset(false);
              }}
            >
              Reset
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="icon-btn"
              title="Save a picture"
              aria-label="Save a picture"
              onClick={() => requestScreenshot()}
            >
              <Icon name="camera" />
            </button>
            <button
              type="button"
              className="icon-btn"
              title="Reset to defaults"
              aria-label="Reset to defaults"
              onClick={() => setConfirmReset(true)}
            >
              <Icon name="reset" />
            </button>
            <button
              type="button"
              className="icon-btn"
              title="Hide the menu"
              aria-label="Hide the menu"
              onClick={onClose}
            >
              <Icon name="close" />
            </button>
          </>
        )}
      </header>
      <div ref={scroll} className="menu-scroll" role="tabpanel" id="menu-panel" aria-labelledby={`menu-tab-${id}`}>
        <SelectionCard />
        <Panel />
      </div>
    </>
  );
};
