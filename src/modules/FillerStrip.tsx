import type { ResolvedModule } from "../layout/types";
import { mm } from "../units";

type Props = {
  module: ResolvedModule;
};

/** Solid white end/spacer panel (no carcass sides — too thin for panels). */
export const FillerStrip = ({ module }: Props) => (
  <mesh
    position={[
      mm(module.position[0]),
      mm(module.position[1] + module.size.height / 2),
      mm(module.position[2]),
    ]}
    rotation={[0, module.rotationY, 0]}
  >
    <boxGeometry
      args={[
        mm(module.size.width),
        mm(module.size.height),
        mm(module.size.depth),
      ]}
    />
    <meshStandardMaterial
      color="#f4f5f6"
      roughness={0.55}
      metalness={0}
      envMapIntensity={0.45}
    />
  </mesh>
);
