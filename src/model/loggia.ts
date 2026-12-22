import { ROOM } from "./room";
import { wallThicknessOf } from "./walls";

const X0 = ROOM.width + wallThicknessOf("east");

/**
 * Loggia outside the living room's east glazing, mm.
 * Outer edges come from the plan (1580 floor + 220 parapet). The photos show
 * a wider parapet than drawn, about 450 with its coping, built inwards.
 */
export const LOGGIA = {
  x0: X0,
  x1: X0 + 1580 + 220,
  /** South face of the insulation on the bedroom wing. */
  z0: 170,
  z1: 4900,
  parapet: 450,
} as const;

const { x0, x1, z0, z1, parapet } = LOGGIA;

const TILE = 600;
/** Tiles along the loggia; the first one, at the north wall, is cut. */
const ROWS = 7;
const FIRST_ROW = 500;
const ROW = (z1 - parapet - z0 - FIRST_ROW) / (ROWS - 1);

/**
 * Joints of the floor tiles, measured in the photos: a straight grid of about
 * 600 × 600, a cut strip along the east parapet and a whole tile at the south
 * one. The rows share out the length, which is itself an estimate.
 */
export const LOGGIA_TILES = {
  /** Open joint. */
  gap: 4,
  xs: [x1 - parapet - 230 - TILE, x1 - parapet - 230],
  zs: Array.from({ length: ROWS - 1 }, (_, i) => z0 + FIRST_ROW + i * ROW),
};

/** Free floor between the glazing and the parapet. */
export const LOGGIA_FOOTPRINT: Array<[number, number]> = [
  [x0, z0],
  [x1 - parapet, z0],
  [x1 - parapet, z1 - parapet],
  [x0, z1 - parapet],
];
