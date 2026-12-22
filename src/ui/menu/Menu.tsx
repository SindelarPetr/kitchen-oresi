import { useEffect } from "react";
import { useKitchen, type MenuTabId } from "../../state/useKitchen";
import { useDevice } from "../useDevice";
import { MenuContent } from "./MenuContent";
import { MenuTabs } from "./MenuTabs";
import { TABS } from "./tabs";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.closest("input, textarea, select") !== null);

/** Panel beside the scene; on a phone a sheet that slides up over it. */
export const Menu = () => {
  const { isMobileShell } = useDevice();
  const menuTab = useKitchen((s) => s.menuTab);
  const setMenuTab = useKitchen((s) => s.setMenuTab);
  const collapsed = useKitchen((s) => s.menuCollapsed);
  const setMenuCollapsed = useKitchen((s) => s.setMenuCollapsed);
  const sheetOpen = useKitchen((s) => s.sheetOpen);
  const setSheetOpen = useKitchen((s) => s.setSheetOpen);
  const select = useKitchen((s) => s.select);

  const open = isMobileShell ? sheetOpen : !collapsed;
  const setOpen = (on: boolean) =>
    isMobileShell ? setSheetOpen(on) : setMenuCollapsed(!on);

  /** Picking the open tab again hides the menu. */
  const pick = (id: MenuTabId) => {
    setOpen(!(open && id === menuTab));
    setMenuTab(id);
  };

  useEffect(() => {
    if (isMobileShell) return;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const tab = TABS[Number(e.key) - 1];
      if (tab) {
        setMenuTab(tab.id);
        setMenuCollapsed(false);
      } else if (e.key === "\\") {
        setMenuCollapsed(!useKitchen.getState().menuCollapsed);
      } else if (e.key === "Escape") {
        select(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobileShell, setMenuTab, setMenuCollapsed, select]);

  if (isMobileShell) {
    return (
      <div className="menu-narrow">
        <aside
          className={`menu-sheet${open ? " menu-sheet--open" : ""}`}
          aria-hidden={!open}
          inert={!open}
          aria-label="Menu"
        >
          <MenuContent onClose={() => setOpen(false)} />
        </aside>
        <MenuTabs active={menuTab} open={open} onPick={pick} />
      </div>
    );
  }

  return (
    <aside className="menu-wide">
      {open && (
        <div className="menu-panel">
          <MenuContent onClose={() => setOpen(false)} />
        </div>
      )}
      <MenuTabs active={menuTab} open={open} vertical onPick={pick} />
    </aside>
  );
};
