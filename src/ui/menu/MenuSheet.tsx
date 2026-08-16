import type { MenuTabId, SheetSnap } from "../../layout/types";
import { MenuBody } from "./MenuBody";
import { MenuHeader } from "./MenuHeader";

type Props = {
  tab: MenuTabId;
  snap: SheetSnap;
  onSnap: (snap: SheetSnap) => void;
};

export const MenuSheet = ({ tab, snap, onSnap }: Props) => (
  <aside
    className={`menu-sheet menu-sheet--${snap}`}
    aria-hidden={snap === "collapsed"}
    inert={snap === "collapsed"}
    aria-label="Kitchen menu"
  >
    <MenuHeader onClose={() => onSnap("collapsed")} />
    <MenuBody tab={tab} />
  </aside>
);
