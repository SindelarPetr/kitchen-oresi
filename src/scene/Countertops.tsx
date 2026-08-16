import { Suspense } from "react";
import { Outlines } from "@react-three/drei";
import { COUNTERTOPS } from "../catalog";
import { MappedBoxGeometry } from "../materials/MappedBoxGeometry";
import { useLaminateMaterial } from "../materials/useLaminateMaterial";
import { useResolvedScene } from "../layout/useResolvedScene";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import type { BacksplashId } from "../catalog";

const CountertopMeshes = () => {
  const countertopId = useKitchen((s) => s.countertop);
  const ct = COUNTERTOPS[countertopId];
  const material = useLaminateMaterial(countertopId);
  const scene = useResolvedScene();
  const inspect = useKitchen((s) => s.inspect);
  const setInspect = useKitchen((s) => s.setInspect);

  return (
    <group>
      {scene.countertops.map((seg) => {
        const selected =
          inspect?.kind === "worktop" && inspect.id === seg.id;
        const args: [number, number, number] = [
          mm(seg.size.width),
          mm(ct?.thickness ?? seg.size.height),
          mm(seg.size.depth),
        ];
        return (
          <mesh
            key={seg.id}
            position={[
              mm(seg.position[0]),
              mm(seg.position[1]),
              mm(seg.position[2]),
            ]}
            rotation={[0, seg.rotationY, 0]}
            material={material}
            onClick={(e) => {
              e.stopPropagation();
              setInspect({ kind: "worktop", id: seg.id });
            }}
          >
            <MappedBoxGeometry args={args} />
            {selected && <Outlines thickness={1.5} color="#4ea1ff" />}
          </mesh>
        );
      })}
      {scene.plinths.map((seg) => (
        <mesh
          key={seg.id}
          position={[
            mm(seg.position[0]),
            mm(seg.position[1]),
            mm(seg.position[2]),
          ]}
          rotation={[0, seg.rotationY, 0]}
        >
          <boxGeometry
            args={[mm(seg.size.width), mm(seg.size.height), mm(seg.size.depth)]}
          />
          <meshStandardMaterial
            color="#e9ebed"
            roughness={0.85}
            envMapIntensity={0.4}
          />
        </mesh>
      ))}
    </group>
  );
};

const BacksplashMeshes = () => {
  const backsplashId = useKitchen((s) => s.backsplash);
  const material = useLaminateMaterial(backsplashId as BacksplashId);
  const scene = useResolvedScene();

  return (
    <group>
      {scene.backsplashes.map((seg) => (
        <mesh
          key={seg.id}
          position={[
            mm(seg.position[0]),
            mm(seg.position[1]),
            mm(seg.position[2]),
          ]}
          rotation={[0, seg.rotationY, 0]}
          material={material}
        >
          <MappedBoxGeometry
            args={[
              mm(seg.size.width),
              mm(seg.size.height),
              mm(seg.size.depth),
            ]}
          />
        </mesh>
      ))}
    </group>
  );
};

export const Countertops = () => (
  <Suspense fallback={null}>
    <CountertopMeshes />
  </Suspense>
);

export const Backsplash = () => (
  <Suspense fallback={null}>
    <BacksplashMeshes />
  </Suspense>
);
