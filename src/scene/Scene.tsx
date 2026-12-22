import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { Room } from "./flat/Room";
import { SceneEnvironment } from "./environment/SceneEnvironment";
import { PostFx } from "./environment/PostFx";
import { ShadowGroup } from "./environment/ShadowGroup";
import { Surroundings } from "./environment/Surroundings";
import { SceneReadySignal } from "./environment/SceneReadySignal";
import { CardinalDirections } from "./overlays/CardinalDirections";
import { ClearanceOverlay } from "./overlays/ClearanceOverlay";
import { DimensionChain } from "./overlays/DimensionChain";
import { RoomLabels } from "./overlays/RoomLabels";
import { registerScreenshot, useScreenshot } from "./useScreenshot";
import { InstallationMarkers } from "./overlays/InstallationMarkers";
import { Furniture } from "./furniture/Furniture";
import { Kitchen, UnderCabinetLights } from "./kitchen/Kitchen";
import { Person } from "./person/Person";
import { WalkFloor } from "./person/WalkFloor";
import { CameraRig } from "./camera/CameraRig";
import { useKitchen } from "../state/useKitchen";

type Props = {
  /** Stop rendering while the canvas is hidden. */
  paused?: boolean;
  onReady?: () => void;
};

const ScreenshotBridge = () => {
  const shot = useScreenshot();
  useEffect(() => registerScreenshot(() => void shot()), [shot]);
  return null;
};

const StopAutoOrbitOnInteract = () => {
  const setAutoOrbit = useKitchen((s) => s.setAutoOrbit);
  const { gl } = useThree();
  useEffect(() => {
    const stop = () => {
      if (useKitchen.getState().autoOrbit) setAutoOrbit(false);
    };
    gl.domElement.addEventListener("pointerdown", stop);
    return () => gl.domElement.removeEventListener("pointerdown", stop);
  }, [gl, setAutoOrbit]);
  return null;
};

export const Scene = ({ paused = false, onReady }: Props) => (
  <Canvas
    className="kitchen-canvas"
    shadows
    frameloop={paused ? "never" : "always"}
    dpr={[1, 2]}
    camera={{ position: [5, 3, 5], fov: 45, near: 0.05, far: 50 }}
    gl={{ antialias: true }}
    onPointerMissed={() => useKitchen.getState().select(null)}
  >
    <CameraRig />
    <ScreenshotBridge />
    <StopAutoOrbitOnInteract />
    <WalkFloor />
    <Suspense fallback={null}>
      <SceneEnvironment />
      <Surroundings />
      <ShadowGroup>
        <Room />
        <Kitchen />
        <Furniture />
        <Person />
      </ShadowGroup>
      <UnderCabinetLights />
      <PostFx />
      {onReady && <SceneReadySignal onReady={onReady} />}
    </Suspense>
    <InstallationMarkers />
    <ClearanceOverlay />
    <DimensionChain />
    <CardinalDirections />
    <Suspense fallback={null}>
      <RoomLabels />
    </Suspense>
  </Canvas>
);
