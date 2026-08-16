import { useEffect } from "react";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { mm } from "../units";

let rectAreaReady = false;

type Props = {
  position: [number, number, number];
  rotationY: number;
  /** Strip length in mm. */
  length: number;
  /** Cabinet depth in mm — strip sits near the front underside. */
  depth: number;
  trimColor: string;
  /** Linear RGB 0–1 (CCT). */
  lightColor: [number, number, number];
  lightIntensity: number;
  /** HDR multiplier for bloom (needs toneMapped={false}). */
  glowIntensity: number;
  on: boolean;
};

/**
 * Under-cabinet J-channel style LED: visible strip + rect area light aimed
 * at the worktop below. Includes a room-facing emissive lip so bloom reads
 * from typical camera angles (the diffuser alone faces the worktop).
 */
export const LedStrip = ({
  position,
  rotationY,
  length,
  depth,
  trimColor,
  lightColor,
  lightIntensity,
  glowIntensity,
  on,
}: Props) => {
  useEffect(() => {
    if (rectAreaReady) return;
    RectAreaLightUniformsLib.init();
    rectAreaReady = true;
  }, []);

  const stripL = mm(length);
  const stripW = mm(10);
  // Sit just under the carcass, inset from the front face
  const localZ = mm(depth) / 2 - mm(38);
  const intensity = on ? lightIntensity : 0;
  const glow = on ? glowIntensity : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group position={[0, -mm(1.5), localZ]}>
        {/* Aluminium channel */}
        <mesh position={[0, mm(0.5), 0]}>
          <boxGeometry args={[stripL + mm(4), mm(4), stripW + mm(2)]} />
          <meshStandardMaterial
            color={trimColor}
            metalness={0.55}
            roughness={0.35}
          />
        </mesh>
        {/* Diffuser / LED face — aimed at the worktop */}
        <mesh position={[0, -mm(0.4), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[stripL, stripW]} />
          <meshStandardMaterial
            color="#f7f9fc"
            emissive={lightColor}
            emissiveIntensity={glow}
            roughness={0.45}
            toneMapped={false}
          />
        </mesh>
        {/* Room-facing lip — what you actually see under the wall units */}
        <mesh position={[0, -mm(0.5), stripW / 2 + mm(0.8)]}>
          <boxGeometry args={[stripL, mm(2.5), mm(1.6)]} />
          <meshStandardMaterial
            color="#f7f9fc"
            emissive={lightColor}
            emissiveIntensity={glow}
            roughness={0.35}
            toneMapped={false}
          />
        </mesh>
        <rectAreaLight
          width={stripL}
          height={stripW}
          intensity={intensity}
          color={lightColor}
          position={[0, -mm(2), 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </group>
    </group>
  );
};
