import { spanAroundHoles } from "../../model/rects";
import { ROOM } from "../../model/room";
import type { WallId } from "../../model/types";
import { wallFrame } from "../../model/walls";

/** Solid part of a wall: x along it, y up, mm. */
export type WallSegment = { x0: number; x1: number; y0: number; y1: number };

/** Splits a wall into boxes around its doors and windows. */
export const buildSegments = (wall: WallId): WallSegment[] => {
  const holes = ROOM.openings
    .filter((o) => o.wall === wall)
    .map((o) => ({
      start: o.x,
      end: o.x + o.width,
      bottom: o.kind === "window" ? o.sillHeight : 0,
      top: o.kind === "window" ? o.sillHeight + o.height : o.height,
    }));

  const segments: WallSegment[] = spanAroundHoles(0, wallFrame(wall).length, holes).map(
    ({ start, end }) => ({ x0: start, x1: end, y0: 0, y1: ROOM.height }),
  );
  for (const { start, end, bottom, top } of holes) {
    if (bottom > 0) segments.push({ x0: start, x1: end, y0: 0, y1: bottom });
    if (top < ROOM.height) segments.push({ x0: start, x1: end, y0: top, y1: ROOM.height });
  }
  return segments;
};
