import type { MenuTabId } from "../../layout/types";
import { useKitchen } from "../../state/useKitchen";
import { Icon } from "./Icon";
import { MENU_DESTINATIONS } from "./menuModel";
import { useTabList } from "./useTabList";

type Props = {
  active: MenuTabId;
  onChange: (id: MenuTabId) => void;
};

export const MenuRail = ({ active, onChange }: Props) => {
  const { onKeyDown } = useTabList(active, onChange);
  const menuCollapsed = useKitchen((s) => s.menuCollapsed);
  const setMenuCollapsed = useKitchen((s) => s.setMenuCollapsed);

  return (
    <div className="menu-rail">
      <nav
        role="tablist"
        aria-orientation="vertical"
        aria-label="Kitchen menu"
        onKeyDown={onKeyDown}
      >
        {MENU_DESTINATIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            id={`menu-tab-${d.id}`}
            role="tab"
            className="menu-nav-btn"
            aria-selected={active === d.id}
            aria-controls={`menu-panel-${d.id}`}
            tabIndex={active === d.id ? 0 : -1}
            onClick={() => onChange(d.id)}
          >
            <Icon name={d.icon} />
            {d.label}
          </button>
        ))}
      </nav>
      <button
        type="button"
        className="menu-nav-btn"
        style={{ marginTop: "auto" }}
        aria-label={menuCollapsed ? "Expand menu" : "Collapse menu"}
        onClick={() => setMenuCollapsed(!menuCollapsed)}
      >
        <Icon name="collapse" />
        {menuCollapsed ? "Open" : "Hide"}
      </button>
    </div>
  );
};
