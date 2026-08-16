import { useState } from "react";
import { requestScreenshot } from "../../aids/useScreenshot";
import { useKitchen } from "../../state/useKitchen";
import { Icon } from "./Icon";
import { destinationById } from "./menuModel";

type Props = {
  collapse?: boolean;
  onClose?: () => void;
};

export const MenuHeader = ({ collapse = false, onClose }: Props) => {
  const menuTab = useKitchen((s) => s.menuTab);
  const menuCollapsed = useKitchen((s) => s.menuCollapsed);
  const setMenuCollapsed = useKitchen((s) => s.setMenuCollapsed);
  const resetToDefaults = useKitchen((s) => s.resetToDefaults);
  const [confirmReset, setConfirmReset] = useState(false);
  const dest = destinationById(menuTab);

  return (
    <header className="menu-header">
      <h2 className="menu-header-title">{dest.label}</h2>
      <div className="menu-header-actions">
        <button
          type="button"
          className="icon-btn"
          title="Screenshot"
          aria-label="Screenshot"
          onClick={() => requestScreenshot()}
        >
          <Icon name="camera" />
        </button>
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
              Reset now
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setConfirmReset(false)}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            className="icon-btn"
            title="Reset to defaults"
            aria-label="Reset to defaults"
            onClick={() => setConfirmReset(true)}
          >
            <Icon name="reset" />
          </button>
        )}
        {collapse && (
          <button
            type="button"
            className="icon-btn"
            title={menuCollapsed ? "Expand menu" : "Collapse menu"}
            aria-label={menuCollapsed ? "Expand menu" : "Collapse menu"}
            onClick={() => setMenuCollapsed(!menuCollapsed)}
          >
            <Icon name="collapse" />
          </button>
        )}
        {onClose && (
          <button
            type="button"
            className="icon-btn"
            title="Close menu"
            aria-label="Close menu"
            onClick={onClose}
          >
            <Icon name="chevron" />
          </button>
        )}
      </div>
    </header>
  );
};
