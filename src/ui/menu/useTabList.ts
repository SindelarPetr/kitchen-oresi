import type { KeyboardEvent } from "react";
import type { MenuTabId } from "../../layout/types";
import { MENU_DESTINATIONS } from "./menuModel";

export const useTabList = (
  active: MenuTabId,
  onChange: (id: MenuTabId) => void,
) => {
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const ids = MENU_DESTINATIONS.map((d) => d.id);
    const i = ids.indexOf(active);
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(ids[(i + 1) % ids.length]);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(ids[(i - 1 + ids.length) % ids.length]);
    } else if (e.key === "Home") {
      e.preventDefault();
      onChange(ids[0]);
    } else if (e.key === "End") {
      e.preventDefault();
      onChange(ids[ids.length - 1]);
    }
  };

  return { onKeyDown };
};
