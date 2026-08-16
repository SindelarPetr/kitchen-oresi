import type { MenuTabId } from "../../layout/types";
import { MenuBody } from "./MenuBody";
import { MenuHeader } from "./MenuHeader";

type Props = {
  tab: MenuTabId;
};

export const MenuPanel = ({ tab }: Props) => (
  <div className="menu-panel">
    <MenuHeader collapse />
    <MenuBody tab={tab} />
  </div>
);
