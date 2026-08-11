import { mm } from "../../units";
import { HANDLES, type HandleId } from "../../catalog";

type Props = {
  handleId: HandleId;
  position: [number, number, number];
  rotation?: [number, number, number];
  length?: number;
};

export const Handle = ({
  handleId,
  position,
  rotation = [0, 0, 0],
  length = 128,
}: Props) => {
  if (handleId === "handleless") return null;
  const def = HANDLES[handleId];

  return (
    <group position={position} rotation={rotation}>
      {handleId === "knob" ? (
        <mesh>
          <sphereGeometry args={[mm(12), 16, 12]} />
          <meshStandardMaterial
            color={def.color}
            metalness={def.metalness}
            roughness={def.roughness}
          />
        </mesh>
      ) : handleId === "edge-pull" ? (
        <mesh>
          <boxGeometry args={[mm(length), mm(8), mm(12)]} />
          <meshStandardMaterial
            color={def.color}
            metalness={def.metalness}
            roughness={def.roughness}
          />
        </mesh>
      ) : (
        <>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[mm(5), mm(5), mm(length), 12]} />
            <meshStandardMaterial
              color={def.color}
              metalness={def.metalness}
              roughness={def.roughness}
            />
          </mesh>
          <mesh position={[-mm(length) / 2 + mm(4), 0, -mm(10)]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[mm(4), mm(4), mm(20), 8]} />
            <meshStandardMaterial
              color={def.color}
              metalness={def.metalness}
              roughness={def.roughness}
            />
          </mesh>
          <mesh position={[mm(length) / 2 - mm(4), 0, -mm(10)]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[mm(4), mm(4), mm(20), 8]} />
            <meshStandardMaterial
              color={def.color}
              metalness={def.metalness}
              roughness={def.roughness}
            />
          </mesh>
        </>
      )}
    </group>
  );
};
