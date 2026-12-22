import { AdaptiveDpr, Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import { PCFShadowMap, SRGBColorSpace, type DirectionalLight, type Object3D } from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { ROOM } from "../../model/room";
import { mm } from "../../model/units";
import { useKitchen } from "../../state/useKitchen";
import { SunBlockers } from "./SunBlockers";

// For the sky light here and the LED strips in the kitchen
RectAreaLightUniformsLib.init();

const W = mm(ROOM.width);
const D = mm(ROOM.depth);
const DAYLIGHT = "#f8f8fb";

/** Towards the sun: south, a little east, about 35° up. */
const SUN: [number, number, number] = [2.6, 7.4, 9.8];

/** Sky light through the living room's glazing: middle, width and height in m. */
const SKYLIGHTS: Array<{
  at: [number, number, number];
  size: [number, number];
  rotationY: number;
  power: number;
}> = [
  // A RectAreaLight shines along its local −Z
  { at: [W - 0.02, 1.25, 2.2], size: [4, 2.3], rotationY: Math.PI / 2, power: 1.5 },
  { at: [3.8, 1.4, D - 0.02], size: [1.6, 1.5], rotationY: 0, power: 1.8 },
  { at: [1.15, 1.4, D - 0.02], size: [0.9, 1.5], rotationY: 0, power: 1.8 },
];

/**
 * Daylight as in the photos of the flat: sun through the south windows, sky
 * light from the glazing, and warm light bounced off the oak and the walls.
 */
export const SceneEnvironment = () => {
  const gl = useThree((s) => s.gl);
  const realistic = useKitchen((s) => s.show.contactShadows);
  const sun = useRef<DirectionalLight>(null);
  const target = useRef<Object3D>(null);

  useEffect(() => {
    gl.outputColorSpace = SRGBColorSpace;
    gl.shadowMap.enabled = realistic;
    gl.shadowMap.type = PCFShadowMap;
    gl.shadowMap.needsUpdate = true;
  }, [gl, realistic]);

  useLayoutEffect(() => {
    if (!sun.current || !target.current) return;
    sun.current.target = target.current;
    target.current.updateMatrixWorld();
  });

  return (
    <>
      <AdaptiveDpr pixelated />
      {/* Reflections and fill, laid out like the living room */}
      <Environment resolution={256} frames={1} environmentIntensity={0.62}>
        <color attach="background" args={["#8a857d"]} />
        <Lightformer
          intensity={0.95}
          color="#fbf7f0"
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
        <Lightformer intensity={2.6} color={DAYLIGHT} position={[-1.5, 1.4, 6]} scale={[2, 3, 1]} />
        <Lightformer intensity={2.6} color={DAYLIGHT} position={[2, 1.4, 6]} scale={[3.4, 3, 1]} />
        <Lightformer
          intensity={2.6}
          color={DAYLIGHT}
          position={[6, 1.4, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8, 3.6, 1]}
        />
        <Lightformer
          intensity={1.1}
          color="#f8f3eb"
          position={[0, 1.4, -6]}
          rotation={[0, Math.PI, 0]}
          scale={[8, 3, 1]}
        />
        <Lightformer
          intensity={1.3}
          color="#f8f3eb"
          position={[-6, 1.6, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[7, 3, 1]}
        />
      </Environment>
      <object3D ref={target} position={[W / 2, 0, D / 2]} />
      <directionalLight
        ref={sun}
        position={[W / 2 + SUN[0], SUN[1], D / 2 + SUN[2]]}
        intensity={realistic ? 3.4 : 0.9}
        color="#fff1dc"
        castShadow={realistic}
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.025}
        shadow-radius={3}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      {realistic && <SunBlockers />}
      {SKYLIGHTS.map(({ at, size, rotationY, power }) => (
        <rectAreaLight
          key={at.join()}
          args={[DAYLIGHT, power, size[0], size[1]]}
          position={at}
          rotation={[0, rotationY, 0]}
        />
      ))}
      <hemisphereLight args={["#fdfaf5", "#c9b79f", 0.2]} />
    </>
  );
};
