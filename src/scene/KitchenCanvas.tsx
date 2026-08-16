import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { Room } from "./Room";
import { Modules } from "./Modules";
import { Countertops, Backsplash } from "./Countertops";
import { SceneEnvironment } from "./SceneEnvironment";
import { PostFx } from "./PostFx";
import { ShadowGroup } from "./ShadowGroup";
import { SceneReadySignal } from "./SceneReadySignal";
import { Furniture } from "./Furniture";
import { Fittings } from "../fittings/Fittings";
import { CardinalDirections } from "../aids/CardinalDirections";
import { ClearanceOverlay } from "../aids/ClearanceOverlay";
import { DimensionChain } from "../aids/DimensionChain";
import { HumanFigure } from "../aids/HumanFigure";
import { registerScreenshot, useScreenshot } from "../aids/useScreenshot";
import { CameraRig } from "../views/CameraRig";
import { useKitchen } from "../state/useKitchen";
import { ROOM } from "../data/room";
import { mm } from "../units";

type Props = {
  joy: { x: number; y: number };
  onReady?: () => void;
};

const ScreenshotBridge = () => {
  const shot = useScreenshot();
  useEffect(() => registerScreenshot(() => void shot()), [shot]);
  return null;
};

const DeselectOnMiss = () => {
  const select = useKitchen((s) => s.select);
  const cameraMode = useKitchen((s) => s.cameraMode);
  if (cameraMode === "walk") return null;
  return (
    <mesh
      position={[mm(ROOM.width / 2), -0.02, mm(ROOM.depth / 2)]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={() => select(null)}
      visible={false}
    >
      <planeGeometry args={[20, 20]} />
    </mesh>
  );
};

const StopAutoOrbitOnInteract = () => {
  const setAutoOrbit = useKitchen((s) => s.setAutoOrbit);
  const { gl } = useThree();
  useEffect(() => {
    const stop = () => setAutoOrbit(false);
    gl.domElement.addEventListener("pointerdown", stop);
    return () => gl.domElement.removeEventListener("pointerdown", stop);
  }, [gl, setAutoOrbit]);
  return null;
};

export const KitchenCanvas = ({ joy, onReady }: Props) => (
  <Canvas
    className="kitchen-canvas"
    shadows
    dpr={[1, 2]}
    camera={{ position: [5, 3, 5], fov: 45, near: 0.05, far: 50 }}
    gl={{ antialias: true, toneMappingExposure: 1 }}
    onPointerMissed={() => {
      if (useKitchen.getState().cameraMode !== "walk") {
        useKitchen.getState().select(null);
      }
    }}
  >
    <CameraRig joy={joy} />
    <ScreenshotBridge />
    <StopAutoOrbitOnInteract />
    <DeselectOnMiss />
    <Suspense fallback={null}>
      <SceneEnvironment />
      <ShadowGroup>
        <Room />
        <Modules />
        <Countertops />
        <Backsplash />
        <Furniture />
        <HumanFigure />
      </ShadowGroup>
      <Fittings />
      <PostFx />
      {onReady && <SceneReadySignal onReady={onReady} />}
    </Suspense>
    <ClearanceOverlay />
    <DimensionChain />
    <CardinalDirections />
  </Canvas>
);
