import { LOGGIA } from "../../model/loggia";
import { ROOM } from "../../model/room";
import { mm } from "../../model/units";
import { wallFrame, wallThicknessOf } from "../../model/walls";
import { buildSegments } from "../flat/wallSegments";

type Box = { at: [number, number, number]; size: [number, number, number]; rotationY?: number };

const H = ROOM.height;
const SLAB = 200;

const WALLS: Box[] = ROOM.walls.flatMap(({ id }) => {
  const { origin, along, outward, rotationY } = wallFrame(id);
  const t = wallThicknessOf(id);
  return buildSegments(id).map(({ x0, x1, y0, y1 }) => {
    const mid = (x0 + x1) / 2;
    return {
      at: [
        origin[0] + along[0] * mid - (outward[0] * t) / 2,
        (y0 + y1) / 2,
        origin[1] + along[1] * mid - (outward[1] * t) / 2,
      ],
      size: [x1 - x0, y1 - y0, t],
      rotationY,
    };
  });
});

const slabOver = (minX: number, maxX: number, minZ: number, maxZ: number): Box => ({
  at: [(minX + maxX) / 2, H + SLAB / 2, (minZ + maxZ) / 2],
  size: [maxX - minX, SLAB, maxZ - minZ],
});

const { minX, maxX, minZ, maxZ } = ROOM.bounds;

/** The storey above: the flat's ceiling and the next loggia. */
const SLABS: Box[] = [
  slabOver(minX - 300, maxX + 300, minZ - 300, maxZ + 300),
  slabOver(LOGGIA.x0, LOGGIA.x1, LOGGIA.z0, LOGGIA.z1),
];

/**
 * Full-height walls and ceiling that only the sun sees. With them it comes in
 * through the windows alone, also while the walls are drawn low.
 */
export const SunBlockers = () => (
  <group>
    {[...WALLS, ...SLABS].map(({ at, size, rotationY = 0 }, i) => (
      <mesh
        key={i}
        position={[mm(at[0]), mm(at[1]), mm(at[2])]}
        rotation={[0, rotationY, 0]}
        castShadow
        // Never in the way of a click
        raycast={() => null}
      >
        <boxGeometry args={[mm(size[0]), mm(size[1]), mm(size[2])]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    ))}
  </group>
);
