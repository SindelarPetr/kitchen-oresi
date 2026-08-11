import { APPLIANCES, COUNTERTOPS } from "../catalog";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import type { ResolvedModule } from "../layout/types";

type Props = {
  module: ResolvedModule;
  hobId: string;
};

/** Flush-fit induction glass — top coplanar with the worktop. */
export const Hob = ({ module, hobId }: Props) => {
  const def = APPLIANCES[hobId];
  const ct = useKitchen((s) => s.countertop);
  if (!def) return null;

  const thickness = COUNTERTOPS[ct]?.thickness ?? 20;
  const glassH = mm(5);
  const w = mm(def.size.width);
  const d = mm(def.size.depth);
  // Module-local: carcass top + worktop thickness = worktop surface
  const counterTopY = mm(module.size.height) + mm(thickness);
  // Glass top flush with worktop (centre sits half thickness below the surface)
  const glassY = counterTopY - glassH / 2;

  const zones: Array<[number, number, number]> = [
    [-w * 0.22, -d * 0.18, 0.075],
    [w * 0.22, -d * 0.18, 0.075],
    [-w * 0.22, d * 0.2, 0.09],
    [w * 0.22, d * 0.16, 0.065],
  ];

  return (
    <group position={[0, glassY, 0]}>
      {/* Ceramic glass surface — flush with worktop */}
      <mesh>
        <boxGeometry args={[w, glassH, d]} />
        <meshPhysicalMaterial
          color="#0a0a0c"
          metalness={0.15}
          roughness={0.08}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
          envMapIntensity={1.1}
        />
      </mesh>
      {/* Induction zones */}
      {zones.map(([x, z, r], i) => (
        <group key={i} position={[x, glassH / 2 + 0.0006, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 0.72, r, 48]} />
            <meshStandardMaterial
              color="#2a2a30"
              roughness={0.45}
              metalness={0.2}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 0.35, r * 0.42, 40]} />
            <meshStandardMaterial
              color="#33333a"
              roughness={0.4}
              metalness={0.15}
            />
          </mesh>
        </group>
      ))}
      {/* Touch control strip */}
      <mesh
        position={[0, glassH / 2 + 0.0005, d / 2 - mm(28)]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[w * 0.45, mm(22)]} />
        <meshStandardMaterial color="#151518" roughness={0.3} metalness={0.3} />
      </mesh>
    </group>
  );
};
