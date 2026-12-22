import {
  HOB,
  RUN_WALLS,
  SINK,
  UNITS,
  WORKTOPS,
  onFloor,
  type RunId,
  type Unit,
} from "./kitchen";
import { ROOM } from "./room";
import { rectAroundHole, type Rect } from "./rects";
import { wallFrame } from "./walls";
import {
  BASE_DEPTH,
  CABINET_TOP,
  PANEL,
  PLINTH_HEIGHT,
  WALL_DEPTH,
  WALL_UNIT_BOTTOM,
  WORKTOP_DEPTH,
  WORKTOP_HEIGHT,
  WORKTOP_THICKNESS,
} from "./units";

/** Selection id of the worktop; units use their own ids. */
export const WORKTOP_ID = "worktop";

export type Vec3 = [number, number, number];

/** Box in world mm, centred at `position`; width runs along the wall. */
export type Box = {
  id: string;
  position: Vec3;
  size: { width: number; height: number; depth: number };
  rotationY: number;
  /** Corner on the run, so a decor carries on from one piece to the next. */
  decorAt: [number, number];
};

const frameOf = (run: RunId) => wallFrame(RUN_WALLS[run]);

/** World [x, z] of a point `along` a run and `out` from its wall. */
export const onRun = (run: RunId, along: number, out: number): [number, number] => {
  const { origin, along: a, outward: o } = frameOf(run);
  return [
    origin[0] + a[0] * along + o[0] * out,
    origin[1] + a[1] * along + o[1] * out,
  ];
};

export const runRotation = (run: RunId) => frameOf(run).rotationY;

const boxOnRun = (
  id: string,
  run: RunId,
  rect: Rect,
  bottom: number,
  height: number,
): Box => {
  const [x, z] = onRun(run, rect.x + rect.w / 2, rect.z + rect.d / 2);
  return {
    id,
    position: [x, bottom + height / 2, z],
    size: { width: rect.w, height, depth: rect.d },
    rotationY: runRotation(run),
    decorAt: [rect.x, -(rect.z + rect.d)],
  };
};

/** Reach of a unit from the wall, front included. */
export const unitReach = (u: Unit) => u.depth + (u.board ? 0 : PANEL);

/** Front row ids, e.g. `oven/1`, or `hood/0/L` for one leaf of a pair. */
export const frontId = (unit: Unit, row: number, leaf?: "L" | "R") =>
  leaf ? `${unit.id}/${row}/${leaf}` : `${unit.id}/${row}`;

/** Every front of a unit that opens. */
export const openableFronts = (unit: Unit): string[] =>
  unit.fronts.flatMap((f, i) => {
    if (f.kind === "door" && f.pair) {
      return [frontId(unit, i, "L"), frontId(unit, i, "R")];
    }
    return [frontId(unit, i)];
  });

const fittedUnit = (kind: Unit["fitted"]): Unit => {
  const unit = UNITS.find((u) => u.fitted === kind);
  if (!unit) throw new Error(`No unit for the ${kind}`);
  return unit;
};

const cutout = (
  unit: Unit,
  item: { width: number; depth: number; fromWall: number },
): Rect => ({
  x: unit.at + (unit.width - item.width) / 2,
  z: item.fromWall,
  w: item.width,
  d: item.depth,
});

/** Cutouts in run-local mm. */
export const CUTOUTS: Record<"west" | "north", Rect> = {
  west: cutout(fittedUnit("sink"), SINK),
  north: cutout(fittedUnit("hob"), HOB),
};

export const WORKTOP_BOXES: Box[] = WORKTOPS.flatMap(({ run, from, to }) =>
  rectAroundHole({ x: from, z: 0, w: to - from, d: WORKTOP_DEPTH }, CUTOUTS[run]).map(
    (rect, i) =>
      boxOnRun(
        `${run}-${i}`,
        run,
        rect,
        WORKTOP_HEIGHT - WORKTOP_THICKNESS,
        WORKTOP_THICKNESS,
      ),
  ),
);

/** Panel in the worktop's decor, 8 mm in the order. */
export const SPLASH_THICKNESS = 8;

export const BACKSPLASH_BOXES: Box[] = WORKTOPS.map(({ run, from, to }) => {
  // The north splash starts behind the west one, in the corner
  const start = run === "north" ? SPLASH_THICKNESS : from;
  return boxOnRun(
    `splash-${run}`,
    run,
    { x: start, z: 0, w: to - start, d: SPLASH_THICKNESS },
    WORKTOP_HEIGHT,
    WALL_UNIT_BOTTOM - WORKTOP_HEIGHT,
  );
});

const PLINTH_DEPTH = BASE_DEPTH - 20;

export const PLINTH_BOXES: Box[] = [
  boxOnRun("plinth-west", "west", { x: 0, z: 0, w: 3930, d: PLINTH_DEPTH }, 0, PLINTH_HEIGHT),
  boxOnRun("plinth-north", "north", { x: PLINTH_DEPTH, z: 0, w: 1968 - PLINTH_DEPTH, d: PLINTH_DEPTH }, 0, PLINTH_HEIGHT),
];

const BASE_REACH = BASE_DEPTH + PANEL;
const WALL_REACH = WALL_DEPTH + PANEL;

/** Strips beside the inner corner, where the fronts of both runs meet. */
export const FILLER_BOXES: Box[] = [
  { run: "west" as const, from: 3278, to: 3930 - BASE_REACH - 2 },
  { run: "north" as const, from: BASE_REACH + 2, to: 599 },
].map(({ run, from, to }) =>
  boxOnRun(
    `filler-${run}`,
    run,
    { x: from, z: BASE_DEPTH, w: to - from, d: PANEL },
    PLINTH_HEIGHT,
    WORKTOP_HEIGHT - WORKTOP_THICKNESS - PLINTH_HEIGHT,
  ),
);

/** Closes the gap between the top cabinets and the ceiling. */
export const CEILING_STRIPS: Box[] = [
  { id: "strip-fridge", run: "west" as const, from: 0, to: 778, d: BASE_REACH },
  { id: "strip-west", run: "west" as const, from: 778, to: 3930, d: WALL_REACH },
  { id: "strip-north", run: "north" as const, from: WALL_REACH, to: 1968, d: WALL_REACH },
].map(({ id, run, from, to, d }) =>
  boxOnRun(id, run, { x: from, z: 0, w: to - from, d }, CABINET_TOP, ROOM.height - CABINET_TOP),
);

/** LED strips under the wall cabinets; the hood lights its own bay. */
export const LED_STRIPS: Array<{ id: string; run: RunId; from: number; to: number }> = [
  { id: "led-west", run: "west", from: 800, to: 3570 },
  { id: "led-north-1", run: "north", from: 365, to: 1035 },
  { id: "led-north-2", run: "north", from: 1665, to: 1935 },
];

export type PlanRect = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };

export const planRect = (box: Pick<Box, "id" | "position" | "size" | "rotationY">): PlanRect => {
  const turned = Math.abs(Math.sin(box.rotationY)) > 0.5;
  const w = turned ? box.size.depth : box.size.width;
  const d = turned ? box.size.width : box.size.depth;
  return {
    id: box.id,
    minX: box.position[0] - w / 2,
    maxX: box.position[0] + w / 2,
    minZ: box.position[2] - d / 2,
    maxZ: box.position[2] + d / 2,
  };
};

/** Floor outline of every unit that stands on the floor, fronts included. */
export const UNIT_OUTLINES: Array<PlanRect & { unit: Unit }> = UNITS.filter(onFloor).map((unit) => ({
  ...planRect(
    boxOnRun(unit.id, unit.run, { x: unit.at, z: 0, w: unit.width, d: unitReach(unit) }, 0, 1),
  ),
  unit,
}));

export const FLOOR_OUTLINES: PlanRect[] = [
  ...UNIT_OUTLINES,
  ...WORKTOP_BOXES.map(planRect),
];

/** Walls that carry cabinets up to the ceiling. */
export const CABINET_WALLS = new Set(
  UNITS.filter((u) => u.row === "top").map((u) => RUN_WALLS[u.run]),
);

export type WalkwayGap = {
  id: string;
  from: [number, number];
  to: [number, number];
  width: number;
};

const westFront = WORKTOP_DEPTH;
const northFront = 520 + WORKTOP_DEPTH;

export const WALKWAYS: WalkwayGap[] = [
  {
    id: "north-south",
    from: [1600, northFront],
    to: [1600, ROOM.depth],
    width: ROOM.depth - northFront,
  },
  {
    id: "west-east",
    from: [westFront, 2600],
    to: [ROOM.width, 2600],
    width: ROOM.width - westFront,
  },
];

export type DimensionSegment = { from: Vec3; to: Vec3; label: string };

const runChain = (run: "west" | "north"): DimensionSegment[] => {
  const units = UNITS.filter((u) => u.run === run && onFloor(u)).sort(
    (a, b) => a.at - b.at,
  );
  const first = units[0].at;
  const parts = [
    ...(first > 0 ? [{ at: 0, width: first }] : []),
    ...units.map(({ at, width }) => ({ at, width })),
  ];
  const last = units[units.length - 1];
  const rest = frameOf(run).length - last.at - last.width;
  if (rest > 5) parts.push({ at: last.at + last.width, width: rest });
  return parts.map(({ at, width }) => {
    const a = onRun(run, at, WORKTOP_DEPTH + 60);
    const b = onRun(run, at + width, WORKTOP_DEPTH + 60);
    return {
      from: [a[0], 30, a[1]],
      to: [b[0], 30, b[1]],
      label: `${Math.round(width)}`,
    };
  });
};

const heightChain = (): DimensionSegment[] => {
  // Just past the end panel, in line with the worktop's front edge
  const x = 1990;
  const z = northFront;
  return [
    [0, WORKTOP_HEIGHT],
    [WORKTOP_HEIGHT, WALL_UNIT_BOTTOM],
    [WALL_UNIT_BOTTOM, CABINET_TOP],
  ].map(([a, b]) => ({ from: [x, a, z], to: [x, b, z], label: `${b - a}` }));
};

export const DIMENSIONS: Array<{ id: string; segments: DimensionSegment[] }> = [
  { id: "west", segments: runChain("west") },
  { id: "north", segments: runChain("north") },
  { id: "heights", segments: heightChain() },
];
