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
  emissive: [number, number, number];
  lightColor: [number, number, number];
  lightIntensity: number;
  on: boolean;
};

/**
 * Under-cabinet J-channel style LED: visible strip + rect area light aimed
 * at the worktop below.
 */
export const LedStrip = ({
  position,
  rotationY,
  length,
  depth,
  trimColor,
  emissive,
  lightColor,
  lightIntensity,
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
        {/* Diffuser / LED face */}
        <mesh position={[0, -mm(0.4), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[stripL, stripW]} />
          <meshStandardMaterial
            color="#f7f9fc"
            emissive={on ? emissive : "#000"}
            emissiveIntensity={on ? 1 : 0}
            roughness={0.45}
            toneMapped={false}
          />
        </mesh>
        {/* Soft area light onto the worktop */}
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
