import { ROOM } from "../../data/room";
import type { ResolvedModule } from "../../layout/types";
import { mm } from "../../units";

export type Aabb = { minX: number; maxX: number; minZ: number; maxZ: number };

const WALL_MARGIN = 0.22; // person radius + clearance from walls (m)
const CABINET_MARGIN = 0.08;

/** Point-in-polygon (ray cast) for the room footprint in metres. */
export const pointInFootprint = (x: number, z: number): boolean => {
  const pts = ROOM.footprint.map(([px, pz]) => [mm(px), mm(pz)] as const);
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i];
    const [xj, zj] = pts[j];
    const intersect =
      zi > z !== zj > z &&
      x < ((xj - xi) * (z - zi)) / (zj - zi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

/** Shrink test: sample a small ring so we keep clear of walls. */
export const insideRoom = (x: number, z: number): boolean => {
  if (!pointInFootprint(x, z)) return false;
  const samples = 8;
  for (let i = 0; i < samples; i++) {
    const a = (i / samples) * Math.PI * 2;
    const sx = x + Math.cos(a) * WALL_MARGIN;
    const sz = z + Math.sin(a) * WALL_MARGIN;
    if (!pointInFootprint(sx, sz)) return false;
  }
  return true;
};

export const moduleAabb = (mod: ResolvedModule): Aabb => {
  const cx = mm(mod.position[0]);
  const cz = mm(mod.position[2]);
  const hw = mm(mod.size.width) / 2 + CABINET_MARGIN;
  const hd = mm(mod.size.depth) / 2 + CABINET_MARGIN;
  // Axis-aligned runs only (0 / ±90 / 180)
  const yaw = ((mod.rotationY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const sideways = Math.abs(Math.sin(yaw)) > 0.7;
  if (sideways) {
    return { minX: cx - hd, maxX: cx + hd, minZ: cz - hw, maxZ: cz + hw };
  }
  return { minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd };
};

export const hitsAabb = (x: number, z: number, box: Aabb): boolean =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

export const resolveWalkPosition = (
  from: { x: number; z: number },
  to: { x: number; z: number },
  obstacles: Aabb[],
): { x: number; z: number } => {
  const tryPos = (x: number, z: number) => {
    if (!insideRoom(x, z)) return false;
    for (const box of obstacles) {
      if (hitsAabb(x, z, box)) return false;
    }
    return true;
  };

  if (tryPos(to.x, to.z)) return to;
  // Slide on axes independently
  if (tryPos(to.x, from.z)) return { x: to.x, z: from.z };
  if (tryPos(from.x, to.z)) return { x: from.x, z: to.z };
  return from;
};

/** Sensible spawn in the open living area. */
export const walkSpawn = (): { x: number; z: number } => ({
  x: mm(3400),
  z: mm(2600),
});
