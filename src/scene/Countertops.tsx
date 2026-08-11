import { Suspense } from "react";
import { COUNTERTOPS } from "../catalog";
import { useLaminateMaterial } from "../materials/useLaminateMaterial";
import { useResolvedScene } from "../layout/useResolvedScene";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import type { BacksplashId } from "../catalog";

const CountertopMeshes = () => {
  const countertopId = useKitchen((s) => s.countertop);
  const ct = COUNTERTOPS[countertopId];
  const material = useLaminateMaterial(countertopId, { repeatX: 2.4, repeatY: 1.2 });
  const scene = useResolvedScene();

  return (
    <group>
      {scene.countertops.map((seg) => (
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
          <boxGeometry
            args={[
              mm(seg.size.width),
              mm(ct?.thickness ?? seg.size.height),
              mm(seg.size.depth),
            ]}
          />
        </mesh>
      ))}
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
  const material = useLaminateMaterial(backsplashId as BacksplashId, {
    repeatX: 2.0,
    repeatY: 1.6,
  });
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
          <boxGeometry
            args={[mm(seg.size.width), mm(seg.size.height), mm(seg.size.depth)]}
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
