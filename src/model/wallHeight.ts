import { CABINET_WALLS } from "./kitchenGeometry";
import { ROOM } from "./room";
import type { WallId } from "./types";
import { WALL_UNIT_BOTTOM } from "./units";

export type WallHeightId = "low" | "half" | "full";

/** Heights the walls can be drawn at, as a share of the full height. */
export const WALL_HEIGHTS: Record<WallHeightId, { label: string; ratio: number }> = {
  low: { label: "Low", ratio: 1 / 3 },
  half: { label: "Half", ratio: 1 / 2 },
  full: { label: "Full", ratio: 1 },
};

/**
 * Visible top edge of a wall, mm above the floor. The two kitchen walls stay
 * full while cabinets hang on them, and never drop below the backsplash.
 */
export const wallTopOf = (
  wall: WallId,
  height: WallHeightId,
  wallUnits = true,
): number => {
  const top = ROOM.height * WALL_HEIGHTS[height].ratio;
  if (!CABINET_WALLS.has(wall)) return top;
  return wallUnits ? ROOM.height : Math.max(top, WALL_UNIT_BOTTOM);
};
