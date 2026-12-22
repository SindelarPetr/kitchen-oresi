import type { WallId } from "./types";
import {
  BASE_DEPTH,
  CABINET_TOP,
  PANEL,
  PLINTH_HEIGHT,
  TOP_ROW_BOTTOM,
  WALL_DEPTH,
  WALL_UNIT_BOTTOM,
  WORKTOP_HEIGHT,
  WORKTOP_THICKNESS,
} from "./units";

/**
 * The ordered kitchen: Oresi contract of 12 Nov 2026, made after the room was
 * measured (`docs/order/oresi-smlouva-2026-11-12.pdf`). Module names of the
 * order stand in the comments.
 *
 * Widths add up to the measured walls: 3928 on the west, 1977 on the north.
 */

/** Runs are measured in mm along their wall, seen from the room: left → right. */
export type RunId = "west" | "north";

export const RUN_WALLS: Record<RunId, WallId> = {
  west: "west",
  north: "north-kitchen",
};

/** One front, or a row of equal leaves. A unit lists its fronts bottom to top. */
export type FrontPart = { height: number } & (
  | {
      kind: "door";
      hinge: "left" | "right";
      /** Two leaves hinged at the outer sides. */
      pair?: boolean;
      /** Milled finger pull; without it the door opens with a push. */
      pull?: "top" | "bottom";
      /** How far it opens, degrees. */
      opens?: number;
    }
  /** `box` is the height of the drawer behind a taller front. */
  | { kind: "drawer"; box?: number }
  /** Hinged at the bottom (dishwasher). */
  | { kind: "drop" }
  | { kind: "oven" }
  | { kind: "microwave" }
);

/** `wall` hangs over the worktop, `top` is the row above it. */
export type UnitRow = "base" | "tall" | "wall" | "top";

export type Unit = {
  id: string;
  label: string;
  row: UnitRow;
  run: RunId;
  /** Start along the run. */
  at: number;
  width: number;
  /** Carcass depth, without the front. */
  depth: number;
  bottom: number;
  height: number;
  fronts: FrontPart[];
  /** Front narrower than the carcass, where a corner hides part of it. */
  front?: { from: number; width: number };
  /** A finished board instead of a cabinet. */
  board?: boolean;
  /** Open shelves at these heights above the floor. */
  shelves?: number[];
  fitted?: "sink" | "hob" | "hood";
};

const BASE_HEIGHT = WORKTOP_HEIGHT - WORKTOP_THICKNESS - PLINTH_HEIGHT; // 720
const WALL_HEIGHT = TOP_ROW_BOTTOM - WALL_UNIT_BOTTOM; // 720
const TOP_HEIGHT = CABINET_TOP - TOP_ROW_BOTTOM; // 410
const TALL_HEIGHT = TOP_ROW_BOTTOM - PLINTH_HEIGHT; // 2050
const FRONT_REACH = BASE_DEPTH + PANEL;

const base = { row: "base", depth: BASE_DEPTH, bottom: PLINTH_HEIGHT, height: BASE_HEIGHT } as const;
const wall = { row: "wall", depth: WALL_DEPTH, bottom: WALL_UNIT_BOTTOM, height: WALL_HEIGHT } as const;
const top = { row: "top", depth: WALL_DEPTH, bottom: TOP_ROW_BOTTOM, height: TOP_HEIGHT } as const;

type Leaf = { hinge: "left" | "right"; pair?: boolean };
const left: Leaf = { hinge: "left" };
const right: Leaf = { hinge: "right" };
const pair: Leaf = { hinge: "left", pair: true };

/**
 * A wall cabinet and the separate one on top of it. They are two carcasses, so
 * there is a floor between them.
 */
const stacked = (
  spec: Pick<Unit, "id" | "label" | "run" | "at" | "width" | "front" | "fitted">,
  door: Leaf,
  topDoor: Leaf = door,
): Unit[] => [
  { ...wall, ...spec, fronts: [{ kind: "door", height: WALL_HEIGHT, pull: "bottom", ...door }] },
  {
    ...top, ...spec, id: `${spec.id}-top`, label: "Top cabinet", fitted: undefined,
    fronts: [{ kind: "door", height: TOP_HEIGHT, ...topDoor }],
  },
];

const endPanel = (id: string, run: RunId, at: number, body: Pick<Unit, "row" | "bottom" | "height" | "depth">): Unit => ({
  ...body, id, label: "End panel", run, at, width: PANEL, depth: body.depth + PANEL, board: true, fronts: [],
});

/** Where the visible fronts of the L-shaped corner wall cabinet meet. */
const WALL_CORNER = WALL_DEPTH + PANEL; // 343

export const UNITS: Unit[] = [
  // West wall, from the window to the corner
  {
    // Custom shelves between the window wall and the fridge; heights from the render
    id: "window-shelves", label: "Open shelves", row: "tall", run: "west", at: 0, width: 160,
    depth: FRONT_REACH, bottom: PLINTH_HEIGHT, height: CABINET_TOP - PLINTH_HEIGHT, fronts: [],
    shelves: [520, 880, 1290, 1705, 2140, 2320, 2480],
  },
  {
    // A14L-60-215L; the window wall and the radiator stop the door at 90°
    id: "fridge", label: "Fridge", row: "tall", run: "west", at: 160, width: 600,
    depth: BASE_DEPTH, bottom: PLINTH_HEIGHT, height: TALL_HEIGHT,
    fronts: [
      { kind: "door", height: BASE_HEIGHT, hinge: "left", pull: "top", opens: 90 },
      { kind: "door", height: TALL_HEIGHT - BASE_HEIGHT, hinge: "left", pull: "bottom", opens: 90 },
    ],
  },
  {
    // N2N-60-60L
    ...top, id: "fridge-top", label: "Cabinet above the fridge", run: "west", at: 160, width: 600, depth: BASE_DEPTH,
    fronts: [{ kind: "door", height: TOP_HEIGHT, hinge: "left", opens: 90 }],
  },
  endPanel("fridge-panel", "west", 760, { row: "tall", bottom: PLINTH_HEIGHT, height: TALL_HEIGHT, depth: BASE_DEPTH }),
  endPanel("fridge-panel-top", "west", 760, { ...top, depth: BASE_DEPTH }),
  {
    // Custom microwave cabinet; the drawer under it is a guess from the elevation
    ...base, id: "microwave", label: "Microwave", run: "west", at: 778, width: 600,
    fronts: [{ kind: "drawer", height: BASE_HEIGHT - 385 }, { kind: "microwave", height: 385 }],
  },
  {
    // ZDI-60UV
    ...base, id: "dishwasher", label: "Dishwasher", run: "west", at: 1378, width: 600,
    fronts: [{ kind: "drop", height: BASE_HEIGHT }],
  },
  {
    // A1D-50DRL, its door fixed to the Franke waste bins
    ...base, id: "sink", label: "Sink with pull-out bins", run: "west", at: 1978, width: 500, fitted: "sink",
    fronts: [{ kind: "drawer", height: BASE_HEIGHT, box: 400 }],
  },
  {
    // A3I-80
    ...base, id: "drawers", label: "Drawers", run: "west", at: 2478, width: 800,
    fronts: [
      { kind: "drawer", height: 290 },
      { kind: "drawer", height: 290 },
      { kind: "drawer", height: 140 },
    ],
  },
  // Z3-90-72, Z3-80-72 twice, Z12-65-72L, with N3Z tops
  ...stacked({ id: "west-wall-1", label: "Wall cabinet", run: "west", at: 778, width: 900 }, pair),
  ...stacked({ id: "west-wall-2", label: "Wall cabinet", run: "west", at: 1678, width: 800 }, pair),
  ...stacked({ id: "west-wall-3", label: "Wall cabinet", run: "west", at: 2478, width: 800 }, pair),
  ...stacked(
    { id: "west-wall-corner", label: "Corner wall cabinet", run: "west", at: 3278, width: 650, front: { from: 0, width: 650 - WALL_CORNER } },
    left,
  ),

  // North wall, from the corner to the hall door
  {
    // A13-90L with the pull-out corner shelves; the west run hides its left half
    ...base, id: "corner", label: "Corner cabinet", run: "north", at: 150, width: 900, front: { from: 450, width: 450 },
    fronts: [{ kind: "door", height: BASE_HEIGHT, hinge: "left", pull: "top" }],
  },
  {
    // A11K-60VD
    ...base, id: "oven", label: "Oven under the hob", run: "north", at: 1050, width: 600, fitted: "hob",
    fronts: [{ kind: "drawer", height: 117 }, { kind: "oven", height: 603 }],
  },
  {
    // A1D-30P, its door fixed to a wire pull-out
    ...base, id: "cargo", label: "Pull-out cabinet", run: "north", at: 1650, width: 300,
    fronts: [{ kind: "drawer", height: BASE_HEIGHT, box: 560 }],
  },
  endPanel("end-panel", "north", 1950, base),
  // The other half of Z12-65-72L, Z2-40-72L, Z2-60-72L with the hood, Z2-30-72P
  ...stacked({ id: "north-wall-corner", label: "Corner wall cabinet", run: "north", at: WALL_CORNER, width: 650 - WALL_CORNER }, right),
  ...stacked({ id: "north-wall-1", label: "Wall cabinet", run: "north", at: 650, width: 400 }, left),
  // The price list has the lower door on the left and the top one on the right
  ...stacked({ id: "hood", label: "Hood cabinet", run: "north", at: 1050, width: 600, fitted: "hood" }, left, right),
  ...stacked({ id: "north-wall-2", label: "Wall cabinet", run: "north", at: 1650, width: 300 }, right),
  endPanel("wall-end-panel", "north", 1950, wall),
  endPanel("wall-end-panel-top", "north", 1950, top),
];

export const unitById = (id: string | null) => UNITS.find((u) => u.id === id);

/** Stands on the floor, unlike the two rows of wall cabinets. */
export const onFloor = (u: Unit) => u.row === "base" || u.row === "tall";

/** Worktop and backsplash extent along each run. */
export const WORKTOPS: Array<{ run: RunId; from: number; to: number }> = [
  // The west slab owns the corner; the north one butts against it
  { run: "west", from: 778, to: 3930 },
  { run: "north", from: 600, to: 1970 },
];

/** Franke Maris MRX 210-40: 400 mm steel bowl with a flat 440 mm rim. */
export const SINK = { width: 400, depth: 400, height: 180, rim: 440, fromWall: 100 };
/** Whirlpool WL S7960 NE. */
export const HOB = { width: 590, depth: 510, fromWall: 45 };
/** Whirlpool WCT3 63F, built into its wall cabinet. */
export const HOOD = { width: 514, depth: 283 };

/** Sockets in the backsplash, from the installation drawings in the order. */
export const SPLASH_SOCKETS: Array<{ id: string; run: RunId; at: number; y: number; count: number }> = [
  { id: "splash-west", run: "west", at: 1200, y: 1100, count: 3 },
  { id: "splash-north", run: "north", at: 400, y: 1100, count: 3 },
];

/**
 * Connections Oresi needs behind the cabinets, from the same drawings. The
 * west drawing measures them from the corner, 3928 along the run.
 */
export const HOOKUPS = {
  /** Three sockets low behind the microwave cabinet. */
  appliances: { run: "west", at: 1128, y: 350 },
  sinkWaste: { run: "west", at: 2328, y: 500 },
  sinkWater: { run: "west", at: 2328, y: 550 },
  ledWest: { run: "west", at: 3628, y: 2000 },
  oven: { run: "north", at: 800, y: 500 },
  hob: { run: "north", at: 800, y: 700 },
  hood: { run: "north", at: 1250, y: 1900 },
  ledNorth: { run: "north", at: 200, y: 2050 },
} as const satisfies Record<string, { run: RunId; at: number; y: number }>;
