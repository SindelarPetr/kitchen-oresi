import { useMemo } from "react";
import { MeshPhysicalMaterial } from "three";
import { APPLIANCES } from "../catalog";
import { sinkTapZ } from "../layout/sinkLayout";
import { mm } from "../units";

type Props = {
  tapId: string;
  /** Cabinet depth (mm) — tap sits on the rear deck behind the bowl. */
  cabinetDepth: number;
  /** Y of countertop top in module-local space. */
  counterTopY: number;
};

export const Tap = ({ tapId, cabinetDepth, counterTopY }: Props) => {
  const def = APPLIANCES[tapId];
  const chrome = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#d0d4d8",
        metalness: 0.98,
        roughness: 0.12,
        envMapIntensity: 1.25,
        clearcoat: 0.4,
        clearcoatRoughness: 0.15,
      }),
    [],
  );

  if (!def) return null;

  return (
    <group position={[0, counterTopY, mm(sinkTapZ(cabinetDepth))]}>
      {/* Deck plate */}
      <mesh position={[0, mm(3), 0]} material={chrome}>
        <cylinderGeometry args={[mm(28), mm(30), mm(6), 24]} />
      </mesh>
      {/* Body */}
      <mesh position={[0, mm(28), 0]} material={chrome}>
        <cylinderGeometry args={[mm(16), mm(20), mm(44), 20]} />
      </mesh>
      {/* Stem */}
      <mesh position={[0, mm(130), 0]} material={chrome}>
        <cylinderGeometry args={[mm(9), mm(10), mm(160), 16]} />
      </mesh>
      {/* Gooseneck arch */}
      <mesh
        position={[0, mm(220), mm(55)]}
        rotation={[Math.PI / 2.35, 0, 0]}
        material={chrome}
      >
        <cylinderGeometry args={[mm(8), mm(8), mm(130), 16]} />
      </mesh>
      {/* Spout */}
      <mesh position={[0, mm(175), mm(115)]} material={chrome}>
        <cylinderGeometry args={[mm(7), mm(5), mm(36), 14]} />
      </mesh>
      {/* Lever */}
      <mesh
        position={[mm(22), mm(48), 0]}
        rotation={[0, 0, Math.PI / 2.6]}
        material={chrome}
      >
        <cylinderGeometry args={[mm(5), mm(5), mm(55), 12]} />
      </mesh>
    </group>
  );
};
