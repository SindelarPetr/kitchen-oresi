import { Suspense, useLayoutEffect, useMemo } from "react";
import {
  MeshPhysicalMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { useLoader } from "@react-three/fiber";
import { assetUrl } from "../assetUrl";
import { APPLIANCES } from "../catalog";
import { mm } from "../units";
import type { ResolvedModule } from "../layout/types";

type Props = {
  module: ResolvedModule;
  hoodId: string;
};

const STEEL_MAP = assetUrl(
  "/textures/oresi/cabinets/dc-steel-art-silver-metal.png",
);

/**
 * Integrated under-cabinet extractor — flush with the wall-unit underside.
 * Body lives inside the carcass; only the textured intake face is visible.
 */
const HoodBody = ({ module, hoodId }: Props) => {
  const def = APPLIANCES[hoodId];
  const map = useLoader(TextureLoader, STEEL_MAP);

  useLayoutEffect(() => {
    map.colorSpace = SRGBColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(1.4, 1);
    map.anisotropy = 8;
    map.needsUpdate = true;
  }, [map]);

  const steel = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#ffffff",
        map,
        metalness: 0.92,
        roughness: 0.28,
        envMapIntensity: 1.05,
      }),
    [map],
  );

  const dark = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#1c1e22",
        metalness: 0.7,
        roughness: 0.45,
      }),
    [],
  );

  if (!def) return null;

  const cabW = mm(module.size.width);
  const cabD = mm(module.size.depth);
  const hoodW = mm(Math.min(def.size.width, module.size.width));
  // When the wall unit is wider than the hob, keep the extractor over the hob end
  const x = (cabW - hoodW) / 2;
  // Slim integrated body sits inside the cabinet footprint
  const bodyH = mm(52);
  // Underside coplanar with cabinet bottom (local y = 0)
  const faceY = -mm(0.4);

  const grilleSlots = 8;
  const slotW = hoodW * 0.72;
  const slotH = mm(7);
  const slotGap = mm(12);
  const grilleCenterZ = -mm(8);

  return (
    <group position={[x, 0, 0]}>
      {/* Textured stainless underside — visible from below */}
      <mesh position={[0, faceY, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
        <planeGeometry args={[hoodW - mm(2), cabD - mm(2)]} />
      </mesh>
      {/* Recessed intake plenum (inside carcass) */}
      <mesh position={[0, bodyH / 2 + mm(2), -mm(8)]} material={dark}>
        <boxGeometry args={[hoodW - mm(36), bodyH, cabD - mm(44)]} />
      </mesh>
      {/* Intake grille slots — flush in the underside face */}
      {Array.from({ length: grilleSlots }, (_, i) => {
        const z =
          grilleCenterZ -
          (i - (grilleSlots - 1) / 2) * (slotH + slotGap);
        return (
          <mesh
            key={i}
            position={[0, faceY - mm(0.2), z]}
            rotation={[Math.PI / 2, 0, 0]}
            material={dark}
          >
            <planeGeometry args={[slotW, slotH]} />
          </mesh>
        );
      })}
      {/* Under-cabinet LED strip along front edge */}
      <mesh position={[0, faceY - mm(0.3), cabD / 2 - mm(22)]}>
        <boxGeometry args={[hoodW - mm(50), mm(2.5), mm(7)]} />
        <meshStandardMaterial
          color="#f5f7fa"
          emissive="#e8eef5"
          emissiveIntensity={0.65}
          roughness={0.4}
        />
      </mesh>
      {/* Touch controls on front underside */}
      {[-1, 0, 1].map((i) => (
        <mesh
          key={i}
          position={[i * mm(26), faceY - mm(0.6), cabD / 2 - mm(16)]}
          material={dark}
        >
          <cylinderGeometry args={[mm(4.5), mm(4.5), mm(1.5), 16]} />
        </mesh>
      ))}
    </group>
  );
};

export const Hood = (props: Props) => (
  <Suspense fallback={null}>
    <HoodBody {...props} />
  </Suspense>
);
