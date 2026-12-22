import { useCallback, useState } from "react";
import { Scene } from "./scene/Scene";
import { FloorPlanView } from "./plan/FloorPlanView";
import { Menu } from "./ui/menu/Menu";
import { PresentationMode } from "./ui/PresentationMode";
import { SceneLoader } from "./ui/SceneLoader";
import { ViewBar } from "./ui/ViewBar";
import { useDevice } from "./ui/useDevice";
import { useKitchen } from "./state/useKitchen";

export const App = () => {
  const { isMobileShell } = useDevice();
  const presentation = useKitchen((s) => s.presentation);
  const showPlan = useKitchen((s) => s.displayMode === "plan");
  const menuCollapsed = useKitchen((s) => s.menuCollapsed);
  const [sceneReady, setSceneReady] = useState(false);
  const markReady = useCallback(() => setSceneReady(true), []);

  const appClass = [
    "app",
    presentation ? "app--presentation" : "",
    isMobileShell ? "app--phone" : menuCollapsed ? "app--menu-collapsed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={appClass}>
      <div className="canvas-wrap">
        {/* Hidden, not unmounted, so 3D comes back at once with its camera */}
        <div className={`scene-layer${showPlan ? " scene-layer--hidden" : ""}`}>
          <SceneLoader ready={sceneReady} />
          <Scene paused={showPlan} onReady={markReady} />
          <ViewBar />
        </div>
        {showPlan && <FloorPlanView />}
      </div>
      {!presentation && <Menu />}
      <PresentationMode />
    </div>
  );
};
