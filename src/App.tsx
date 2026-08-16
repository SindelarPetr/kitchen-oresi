import { useState } from "react";
import { KitchenCanvas } from "./scene/KitchenCanvas";
import { FloorPlanView } from "./scene/FloorPlanView";
import { Menu } from "./ui/menu/Menu";
import { PresentationMode } from "./ui/PresentationMode";
import { WalkOverlay } from "./ui/WalkOverlay";
import { useDevice } from "./platform/useDevice";
import { useKitchen } from "./state/useKitchen";

export const App = () => {
  const { isMobileShell } = useDevice();
  const presentation = useKitchen((s) => s.presentation);
  const displayMode = useKitchen((s) => s.displayMode);
  const menuCollapsed = useKitchen((s) => s.menuCollapsed);
  const [joy, setJoy] = useState({ x: 0, y: 0 });

  const appClass = [
    "app",
    presentation ? "app--presentation" : "",
    !isMobileShell && menuCollapsed ? "app--menu-collapsed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={appClass}>
      <div className="canvas-wrap">
        {displayMode === "plan" ? (
          <FloorPlanView />
        ) : (
          <>
            <KitchenCanvas joy={joy} />
            <WalkOverlay joy={joy} setJoy={setJoy} />
          </>
        )}
      </div>
      {!presentation && <Menu />}
      <PresentationMode />
    </div>
  );
};
