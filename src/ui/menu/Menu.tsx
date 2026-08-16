import { useEffect } from "react";
import type { MenuTabId } from "../../layout/types";
import { useDevice } from "../../platform/useDevice";
import { useKitchen } from "../../state/useKitchen";
import { MENU_DESTINATIONS } from "./menuModel";
import { MenuPanel } from "./MenuPanel";
import { MenuRail } from "./MenuRail";
import { MenuSheet } from "./MenuSheet";
import { MenuTabBar } from "./MenuTabBar";

const publishInsets = (
  root: HTMLElement,
  values: { insetB: string; insetR: string },
) => {
  root.style.setProperty("--menu-inset-b", values.insetB);
  root.style.setProperty("--menu-inset-r", values.insetR);
};

export const Menu = () => {
  const { isMobileShell } = useDevice();
  const menuTab = useKitchen((s) => s.menuTab);
  const setMenuTab = useKitchen((s) => s.setMenuTab);
  const menuCollapsed = useKitchen((s) => s.menuCollapsed);
  const setMenuCollapsed = useKitchen((s) => s.setMenuCollapsed);
  const sheetSnap = useKitchen((s) => s.sheetSnap);
  const setSheetSnap = useKitchen((s) => s.setSheetSnap);
  const select = useKitchen((s) => s.select);
  const setInspect = useKitchen((s) => s.setInspect);

  useEffect(() => {
    const root = document.querySelector(".app") as HTMLElement | null;
    if (!root) return;

    const apply = () => {
      if (isMobileShell) {
        const tabbar = 64;
        const vh = window.innerHeight;
        const sheetH = Math.min(vh * 0.78, 720);
        const visible =
          sheetSnap === "collapsed"
            ? 0
            : sheetSnap === "half"
              ? Math.min(vh * 0.42, 390)
              : sheetH;
        publishInsets(root, {
          insetB: `${tabbar + visible}px`,
          insetR: "0px",
        });
        return;
      }
      const rail = 76;
      const panel = Math.min(400, window.innerWidth * 0.4);
      const width = menuCollapsed ? rail : rail + panel;
      publishInsets(root, {
        insetB: "0px",
        insetR: `${width}px`,
      });
    };

    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--menu-inset-b");
      root.style.removeProperty("--menu-inset-r");
    };
  }, [isMobileShell, menuCollapsed, sheetSnap]);

  useEffect(() => {
    if (isMobileShell) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key >= "1" && e.key <= "5") {
        const dest = MENU_DESTINATIONS[Number(e.key) - 1];
        if (dest) {
          setMenuTab(dest.id);
          setMenuCollapsed(false);
        }
      } else if (e.key === "\\") {
        setMenuCollapsed(!useKitchen.getState().menuCollapsed);
      } else if (e.key === "Escape") {
        select(null);
        setInspect(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobileShell, setMenuTab, setMenuCollapsed, select, setInspect]);

  const onWideTab = (id: MenuTabId) => {
    setMenuTab(id);
    if (menuCollapsed) setMenuCollapsed(false);
  };

  const onNarrowTab = (id: MenuTabId) => {
    if (sheetSnap !== "collapsed" && id === menuTab) {
      setSheetSnap("collapsed");
      return;
    }
    setMenuTab(id);
    if (sheetSnap === "collapsed") setSheetSnap("half");
  };

  if (isMobileShell) {
    return (
      <div className="menu-narrow">
        <MenuSheet tab={menuTab} snap={sheetSnap} onSnap={setSheetSnap} />
        <MenuTabBar active={menuTab} onChange={onNarrowTab} />
      </div>
    );
  }

  return (
    <aside
      className={`menu-wide${menuCollapsed ? " menu-wide--collapsed" : ""}`}
    >
      <MenuPanel tab={menuTab} />
      <MenuRail active={menuTab} onChange={onWideTab} />
    </aside>
  );
};
