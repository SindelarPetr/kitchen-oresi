import { FURNITURE_OUTLINES } from "../../model/furniture";
import { FIXTURE_OUTLINES, SHOWER_PANE } from "../../model/fixtures";
import { LOGGIA_FOOTPRINT } from "../../model/loggia";
import { ROOM } from "../../model/room";
import type { RoomOpening } from "../../model/types";
import { FLOOR_OUTLINES } from "../../model/kitchenGeometry";
import { openingFootprint, wallFrame } from "../../model/walls";
import { mm } from "../../model/units";

/** Everything here is in metres, like the scene. */
export type Aabb = { minX: number; maxX: number; minZ: number; maxZ: number };

/** Half the body width plus a little air. */
const WALL_MARGIN = 0.22;
/** Hips clear a cabinet more closely than shoulders clear a wall. */
const BODY_MARGIN = 0.16;

const inPolygon = (
  x: number,
  z: number,
  pts: ReadonlyArray<readonly [number, number]>,
): boolean => {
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

type Footprint = Array<[number, number]>;

const toMetres = (pts: Footprint) => pts.map(([px, pz]) => [mm(px), mm(pz)] as const);

const GLASS_DOORS = ROOM.openings.filter((o) => o.kind === "door" && o.glazed);

/** Rooms plus the interior doorways that join them. */
const roomPolysM = [
  ...ROOM.rooms.map((r) => r.footprint),
  ...ROOM.openings
    .filter((o) => o.kind === "door" && !o.glazed && !o.exterior)
    .map(openingFootprint),
].map(toMetres);

/** The rooms, and the loggia through its glass door. */
const walkPolysM = [
  ...roomPolysM,
  ...[LOGGIA_FOOTPRINT, ...GLASS_DOORS.map(openingFootprint)].map(toMetres),
];

/** Point-in-polygon (ray cast) for any apartment room. */
export const pointInFootprint = (x: number, z: number): boolean =>
  roomPolysM.some((pts) => inPolygon(x, z, pts));

const onFloor = (x: number, z: number): boolean =>
  walkPolysM.some((pts) => inPolygon(x, z, pts));

/** Samples a small ring, so the body keeps clear of walls. */
const clearOfWalls = (x: number, z: number): boolean => {
  if (!onFloor(x, z)) return false;
  const samples = 8;
  for (let i = 0; i < samples; i++) {
    const a = (i / samples) * Math.PI * 2;
    const sx = x + Math.cos(a) * WALL_MARGIN;
    const sz = z + Math.sin(a) * WALL_MARGIN;
    if (!onFloor(sx, sz)) return false;
  }
  return true;
};

const grow = (o: Aabb): Aabb => ({
  minX: mm(o.minX) - BODY_MARGIN,
  maxX: mm(o.maxX) + BODY_MARGIN,
  minZ: mm(o.minZ) - BODY_MARGIN,
  maxZ: mm(o.maxZ) + BODY_MARGIN,
});

/** Where the leaf of a glass door stands when it is open into the room. */
const openLeaf = (o: RoomOpening): Aabb => {
  const { origin, along, outward } = wallFrame(o.wall);
  const hinge = o.kind === "door" && o.swing.includes("left") ? o.x : o.x + o.width;
  const x = origin[0] + along[0] * hinge;
  const z = origin[1] + along[1] * hinge;
  const endX = x + outward[0] * o.width;
  const endZ = z + outward[1] * o.width;
  return {
    minX: Math.min(x, endX),
    maxX: Math.max(x, endX),
    minZ: Math.min(z, endZ),
    maxZ: Math.max(z, endZ),
  };
};

/** Cabinets, heaters and sanitary ware; the shower is open past its fixed pane. */
const OBSTACLES: Aabb[] = [
  ...FLOOR_OUTLINES,
  ...FIXTURE_OUTLINES.filter((o) => o.kind !== "shower"),
  SHOWER_PANE,
  ...GLASS_DOORS.map(openLeaf),
].map(grow);

const FURNITURE = FURNITURE_OUTLINES.map(grow);

let furnished = true;

export const isFurnished = () => furnished;

/** Furniture that is not shown is not in the way either. */
export const setFurnished = (on: boolean) => {
  furnished = on;
};

const hits = (x: number, z: number, box: Aabb): boolean =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

/** Whether a person can stand here. */
export const canStand = (x: number, z: number): boolean =>
  !OBSTACLES.some((box) => hits(x, z, box)) &&
  !(furnished && FURNITURE.some((box) => hits(x, z, box))) &&
  clearOfWalls(x, z);

/** One step towards `to`, sliding along whatever is in the way. */
export const slide = (
  from: { x: number; z: number },
  to: { x: number; z: number },
): { x: number; z: number } => {
  if (canStand(to.x, to.z)) return to;
  if (canStand(to.x, from.z)) return { x: to.x, z: from.z };
  if (canStand(from.x, to.z)) return { x: from.x, z: to.z };
  return from;
};
