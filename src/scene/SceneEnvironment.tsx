import { AdaptiveDpr, Environment, Lightformer } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import {
  NeutralToneMapping,
  PCFSoftShadowMap,
  SRGBColorSpace,
  type DirectionalLight,
  type Object3D,
} from "three";
import { useKitchen } from "../state/useKitchen";
import { ROOM } from "../data/room";
import { mm } from "../units";

const W = mm(ROOM.width);
const D = mm(ROOM.depth);

/**
 * Neutral showroom lighting with optional real directional shadows from the
 * south glazing key light. SoftShadows (PCSS) is avoided — it fights the
 * Bloom EffectComposer and can blank the whole frame.
 */
export const SceneEnvironment = () => {
  const { gl } = useThree();
  const shadows = useKitchen((s) => s.show.contactShadows);
  const lightRef = useRef<DirectionalLight>(null);
  const targetRef = useRef<Object3D>(null);

  useEffect(() => {
    // Bloom's EffectComposer also touches toneMapping; only set when bloom is off.
    if (!useKitchen.getState().show.bloom) {
      gl.toneMapping = NeutralToneMapping;
      gl.toneMappingExposure = 0.82;
    }
    gl.outputColorSpace = SRGBColorSpace;
    gl.shadowMap.enabled = shadows;
    gl.shadowMap.type = PCFSoftShadowMap;
    gl.shadowMap.needsUpdate = true;
  }, [gl, shadows]);

  useLayoutEffect(() => {
    const light = lightRef.current;
    const target = targetRef.current;
    if (!light || !target) return;
    light.target = target;
    target.updateMatrixWorld();
  });

  return (
    <>
      <AdaptiveDpr pixelated />
      <color attach="background" args={["#24272b"]} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0e0f11"]} />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#f6f9fc"
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffffff"
          position={[0, 1.1, 6]}
          scale={[7, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#e7edf4"
          position={[0, 1.4, -6]}
          rotation={[0, Math.PI, 0]}
          scale={[7, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#f2f5f9"
          position={[-6, 1.6, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.85}
          color="#f4f8fc"
          position={[6, 1.4, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[7, 3.4, 1]}
        />
      </Environment>
      <object3D ref={targetRef} position={[W / 2, mm(400), D / 2]} />
      <directionalLight
        ref={lightRef}
        position={[W * 0.45, mm(3200), D + 4]}
        intensity={1.05}
        color="#ffffff"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.04}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <hemisphereLight args={["#f4f7fa", "#cdd2d8", 0.4]} />
      <ambientLight intensity={0.14} color="#eef2f6" />
    </>
  );
};
