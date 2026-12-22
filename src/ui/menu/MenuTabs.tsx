import type { KeyboardEvent } from "react";
import type { MenuTabId } from "../../state/useKitchen";
import { Icon } from "./Icon";
import { TABS } from "./tabs";

type Props = {
  active: MenuTabId;
  /** Whether the panel of the active tab is visible. */
  open: boolean;
  vertical?: boolean;
  onPick: (id: MenuTabId) => void;
};

/** Tab buttons: a rail beside the panel, or a bar along the bottom of a phone. */
export const MenuTabs = ({ active, open, vertical = false, onPick }: Props) => {
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const i = TABS.findIndex((t) => t.id === active);
    const target = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: TABS.length - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = TABS[(target + TABS.length) % TABS.length];
    document.getElementById(`menu-tab-${next.id}`)?.focus();
    onPick(next.id);
  };

  return (
    <nav
      className={vertical ? "menu-rail" : "menu-tabbar"}
      role="tablist"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      aria-label="Menu"
      onKeyDown={onKeyDown}
    >
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          id={`menu-tab-${t.id}`}
          role="tab"
          className="menu-nav-btn"
          aria-selected={open && active === t.id}
          aria-controls="menu-panel"
          tabIndex={active === t.id ? 0 : -1}
          onClick={() => onPick(t.id)}
        >
          <Icon name={t.icon} size={20} />
          {t.label}
        </button>
      ))}
    </nav>
  );
};
