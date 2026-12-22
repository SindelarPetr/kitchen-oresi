/** Convert millimetres to metres for Three.js. */
export const mm = (v: number) => v / 1000;

/*
 * Kitchen heights and depths below come from the elevations in the Oresi order
 * of 12 Nov 2026 (`docs/order/`): 150 + 720 + 38 + 572 + 720 + 410 = 2610.
 */

/** Cabinet board and front thickness. */
export const PANEL = 18;
/** Shadow gap between neighbouring fronts. */
export const FRONT_GAP = 4;
export const PLINTH_HEIGHT = 150;
/**
 * As drawn in the order. A compact slab is usually 12 mm, which would put the
 * worktop at 882; the cabinets stay where they are either way.
 */
export const WORKTOP_THICKNESS = 38;
/** Finished floor to the top of the worktop. */
export const WORKTOP_HEIGHT = 908;
/** Backsplash runs from the worktop to the wall cabinets. */
export const WALL_UNIT_BOTTOM = 1480;
/** Joint between the wall cabinets and the row under the ceiling. */
export const TOP_ROW_BOTTOM = 2200;
/** A strip cut on site closes the last 4 cm to the ceiling. */
export const CABINET_TOP = 2610;
export const BASE_DEPTH = 565;
export const WALL_DEPTH = 325;
export const WORKTOP_DEPTH = 600;
export const MIN_WALKWAY = 1000;
