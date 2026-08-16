import type { MenuTabId } from "../../layout/types";
import { Icon } from "./Icon";
import { MENU_DESTINATIONS } from "./menuModel";
import { useTabList } from "./useTabList";

type Props = {
  active: MenuTabId;
  onChange: (id: MenuTabId) => void;
};

export const MenuTabBar = ({ active, onChange }: Props) => {
  const { onKeyDown } = useTabList(active, onChange);

  return (
    <nav
      className="menu-tabbar"
      role="tablist"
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
          <Icon name={d.icon} size={20} />
          {d.label}
        </button>
      ))}
    </nav>
  );
};
