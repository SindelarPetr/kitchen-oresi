import type { RoomOpening, WallId, WallSegment } from "./types";
import { ROOM } from "./room";

/** Look up a named wall segment from the room definition. */
export const wallFrame = (wall: WallId): WallSegment => {
  const seg = ROOM.walls.find((w) => w.id === wall);
  if (!seg) {
    throw new Error(`Unknown wall segment: ${wall}`);
  }
  return seg;
};

/** Plan thickness for a wall (falls back to room default). */
export const wallThicknessOf = (wall: WallId): number =>
  wallFrame(wall).thickness ?? ROOM.wallThickness;

/** Floor polygon [x, z] mm under an opening, through the wall thickness. */
export const openingFootprint = (op: RoomOpening): Array<[number, number]> => {
  const { origin, along, outward, thickness } = wallFrame(op.wall);
  const at = (run: number, depth: number): [number, number] => [
    origin[0] + along[0] * run - outward[0] * depth,
    origin[1] + along[1] * run - outward[1] * depth,
  ];
  return [
    at(op.x, 0),
    at(op.x + op.width, 0),
    at(op.x + op.width, thickness),
    at(op.x, thickness),
  ];
};
