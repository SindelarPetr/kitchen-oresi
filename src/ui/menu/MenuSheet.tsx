import { useRef, type PointerEvent } from "react";
import type { MenuTabId, SheetSnap } from "../../layout/types";
import { MenuBody } from "./MenuBody";
import { MenuHeader } from "./MenuHeader";

type Props = {
  tab: MenuTabId;
  snap: SheetSnap;
  onSnap: (snap: SheetSnap) => void;
};

export const MenuSheet = ({ tab, snap, onSnap }: Props) => {
  const startY = useRef(0);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    startY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const dy = e.clientY - startY.current;
    if (dy < -40) onSnap(snap === "collapsed" ? "half" : "tall");
    else if (dy > 40) onSnap(snap === "tall" ? "half" : "collapsed");
  };

  return (
    <aside
      className={`menu-sheet menu-sheet--${snap}`}
      aria-hidden={snap === "collapsed"}
      inert={snap === "collapsed"}
      aria-label="Kitchen menu"
    >
      <button
        type="button"
        className="sheet-grabber"
        aria-label="Resize menu"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      />
      <MenuHeader />
      <MenuBody tab={tab} />
    </aside>
  );
};
