import { useState } from "react";
import { KitchenCanvas } from "./scene/KitchenCanvas";
import { DesktopPanel } from "./ui/DesktopPanel";
import { MobileSheet } from "./ui/MobileSheet";
import { PresentationMode } from "./ui/PresentationMode";
import { WalkOverlay } from "./ui/WalkOverlay";
import { useDevice } from "./platform/useDevice";
import { useKitchen } from "./state/useKitchen";

export const App = () => {
  const { isMobileShell } = useDevice();
  const presentation = useKitchen((s) => s.presentation);
  const [joy, setJoy] = useState({ x: 0, y: 0 });

  return (
    <div className="app">
      <div className="canvas-wrap">
        <KitchenCanvas joy={joy} />
        <WalkOverlay joy={joy} setJoy={setJoy} />
      </div>
      {!presentation && (isMobileShell ? <MobileSheet /> : <DesktopPanel />)}
      <PresentationMode />
    </div>
  );
};
