import { ROOM } from "../data/room";
import { mm } from "../units";
import { wallThicknessOf } from "../layout/wallFrame";

/** Walk-out slab + railing outside the east glazed wall (plan: 1580 mm deep). */
const DEPTH = 1580;
const SLAB = 80;
const RAIL_H = 1100;

export const Loggia = () => {
  const wallT = wallThicknessOf("east");
  const x0 = ROOM.width + wallT;
  const midX = x0 + DEPTH / 2;
  const midZ = ROOM.depth / 2;
  const outerX = x0 + DEPTH;

  return (
    <group>
      <mesh position={[mm(midX), mm(SLAB / 2), mm(midZ)]}>
        <boxGeometry args={[mm(DEPTH), mm(SLAB), mm(ROOM.depth)]} />
        <meshStandardMaterial color="#c8ccd0" roughness={0.88} />
      </mesh>
      <mesh position={[mm(outerX), mm(RAIL_H / 2), mm(midZ)]}>
        <boxGeometry args={[mm(18), mm(RAIL_H), mm(ROOM.depth)]} />
        <meshPhysicalMaterial
          color="#cfe8ff"
          transparent
          opacity={0.18}
          roughness={0.08}
          metalness={0}
        />
      </mesh>
    </group>
  );
};
