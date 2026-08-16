/** Convert millimetres to metres for Three.js. */
export const mm = (v: number) => v / 1000;

export const PANEL = 18;
/** Reveal between neighbouring door / drawer fronts (mm). */
export const FRONT_GAP = 6;
export const PLINTH_HEIGHT = 100;
export const BASE_CARCASS_HEIGHT = 720;
/** Floor-to-ceiling tall units sit on the plinth like base cabinets. */
export const TALL_CARCASS_HEIGHT = 2500 - PLINTH_HEIGHT;
/** Compact laminate worktop — 2 cm throughout. */
export const COUNTER_THICKNESS = 20;
/**
 * Front overhang past door / drawer fronts (mm). Worktop depth =
 * carcass depth + PANEL + this.
 */
export const WORKTOP_FRONT_OVERHANG = 25;
export const worktopDepthFromCarcass = (carcassDepth: number) =>
  carcassDepth + PANEL + WORKTOP_FRONT_OVERHANG;
export const WORKTOP_HEIGHT = PLINTH_HEIGHT + BASE_CARCASS_HEIGHT + COUNTER_THICKNESS;
/** Nominal tiled / laminate splash height under wall cabinets. */
export const BACKSPLASH_HEIGHT = 600;
/** Gap between backsplash top and underside of wall cabinets (0 = flush). */
export const BACKSPLASH_TO_UPPER_GAP = 0;
export const WALL_CABINET_BOTTOM =
  WORKTOP_HEIGHT + BACKSPLASH_HEIGHT + BACKSPLASH_TO_UPPER_GAP;
/** Mid wall cabinets above the worktop / splash. */
export const WALL_CABINET_HEIGHT = 720;
export const TOP_CABINET_BOTTOM = WALL_CABINET_BOTTOM + WALL_CABINET_HEIGHT;
/**
 * Fridge housing stops under the ceiling (top) row — no mid-upper above it.
 * A deep top cabinet (560 = fridge depth) sits on top.
 */
export const FRIDGE_COLUMN_HEIGHT = TOP_CABINET_BOTTOM - PLINTH_HEIGHT;
/** Top cabinets fill from mid-row top to the 2500 mm ceiling. */
export const TOP_CABINET_HEIGHT = 2500 - TOP_CABINET_BOTTOM;
export const MIN_WALKWAY = 1000;
export const WALL_THICKNESS = 115; // default interior partition (plan)
export const SOCKET_ABOVE_WORKTOP = 200;
export const DEFAULT_HUMAN_HEIGHT = 1750;
/**
 * Finished post / white slab at an L-corner seam so door fronts sit clear of
 * the inner corner (mm).
 */
export const CORNER_DOOR_POST = 50;
/** Standard mid-wall / ceiling cabinet depth. */
export const WALL_CABINET_DEPTH = 320;
/** Standard base carcass depth. */
export const BASE_CARCASS_DEPTH = 560;
/**
 * Clearance before a run that meets an L-corner: neighbouring carcass depth +
 * front + scribe + white corner slab. Same idea on both arms; depth differs
 * for wall (320) vs base (560).
 */
export const runLOffset = (carcassDepth: number) =>
  carcassDepth + PANEL + 12 + CORNER_DOOR_POST;
export const WALL_L_OFFSET = runLOffset(WALL_CABINET_DEPTH);
/** Base L clear — 60 mm tighter than the full formula so corner drawers gain width. */
export const BASE_L_OFFSET = runLOffset(BASE_CARCASS_DEPTH) - 60;
