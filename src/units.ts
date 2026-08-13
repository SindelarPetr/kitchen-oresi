/** Convert millimetres to metres for Three.js. */
export const mm = (v: number) => v / 1000;

export const PANEL = 18;
export const FRONT_GAP = 4;
export const PLINTH_HEIGHT = 100;
export const BASE_CARCASS_HEIGHT = 720;
/** Floor-to-ceiling tall units sit on the plinth like base cabinets. */
export const TALL_CARCASS_HEIGHT = 2500 - PLINTH_HEIGHT;
/** Compact laminate worktop — 2 cm throughout. */
export const COUNTER_THICKNESS = 20;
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
export const WALL_THICKNESS = 115;
export const SOCKET_ABOVE_WORKTOP = 200;
export const DEFAULT_HUMAN_HEIGHT = 1750;
