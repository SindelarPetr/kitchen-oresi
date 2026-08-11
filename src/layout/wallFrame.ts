import type { WallId, WallSegment } from "./types";
import { ROOM } from "../data/room";

/** Look up a named wall segment from the room definition. */
export const wallFrame = (wall: WallId): WallSegment => {
  const seg = ROOM.walls.find((w) => w.id === wall);
  if (!seg) {
    throw new Error(`Unknown wall segment: ${wall}`);
  }
  return seg;
};

export const wallNormal = (wall: WallId): [number, number, number] => {
  const seg = wallFrame(wall);
  return [seg.outward[0], 0, seg.outward[1]];
};
