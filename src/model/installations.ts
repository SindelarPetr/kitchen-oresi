import { onRun } from "./kitchenGeometry";
import { wallFrame } from "./walls";
import { FIXTURES, type FixtureOf } from "./fixtures";
import { HOOKUPS, SPLASH_SOCKETS, type RunId } from "./kitchen";
import { ROOM } from "./room";

/**
 * Installation plan of the flat (`docs/plans/instalace-bytu.pdf` and its legend).
 *
 * Positions are world mm. The plan measures from the rough structure without
 * plaster to the axis of each element, so expect 10…15 mm of difference.
 */

export type InstallKind =
  | "light"
  | "switch"
  | "socket"
  | "data"
  | "power"
  | "water"
  | "vent"
  | "board"
  | "safety";

export const INSTALL_KINDS: Record<InstallKind, { label: string; color: string; symbol: string }> = {
  light: { label: "Ceiling light", color: "#f2b705", symbol: "light" },
  switch: { label: "Switch", color: "#7c5cff", symbol: "switch" },
  socket: { label: "Socket", color: "#1f8fff", symbol: "socket" },
  data: { label: "TV / data", color: "#0fa3a3", symbol: "data" },
  power: { label: "Cable outlet", color: "#e5642d", symbol: "power" },
  water: { label: "Water and waste", color: "#2f6fd0", symbol: "water" },
  vent: { label: "Ventilation", color: "#7d8894", symbol: "vent" },
  board: { label: "Boards and intercom", color: "#4b5563", symbol: "board" },
  safety: { label: "Detector / contact", color: "#d6336c", symbol: "safety" },
};

export type InstallPoint = {
  id: string;
  kind: InstallKind;
  label: string;
  /** World [x, z]. */
  at: [number, number];
  /** Height above the floor; unknown heights are left out. */
  y?: number;
  /** Direction into the room, so the symbols can stand clear of the wall. */
  facing?: [number, number];
  note?: string;
};

export const CEILING_LIGHTS: Array<{ id: string; label: string; at: [number, number]; note?: string }> = [
  { id: "light-kitchen", label: "Kitchen light", at: [1200, 1720] },
  { id: "light-dining", label: "Dining light", at: [1902, 2850] },
  { id: "light-living", label: "Living room light", at: [4169, 2002] },
  { id: "light-hall", label: "Hall light", at: [2523, -2085] },
  { id: "light-entrance", label: "Entrance light", at: [166, -4418] },
  { id: "light-bedroom", label: "Bedroom light", at: [5496, -2037] },
];

const isOutlets = (f: (typeof FIXTURES)[number]): f is FixtureOf<"outlets"> =>
  f.kind === "outlets";

const outletPoints: InstallPoint[] = FIXTURES.filter(isOutlets).map((f) => {
  const kinds = f.rows.flat();
  const [ox, oz] = wallFrame(f.wall).outward;
  const side = f.back ? -1 : 1;
  return {
    id: f.id,
    kind: kinds.includes("data") ? "data" : kinds.includes("socket") ? "socket" : "switch",
    label: f.label,
    at: f.at,
    y: f.y,
    facing: [ox * side, oz * side],
    note: f.note,
  };
});

const splashPoints: InstallPoint[] = SPLASH_SOCKETS.map(({ id, run, at, y, count }) => {
  const wall = onRun(run, at, 0);
  const front = onRun(run, at, 1);
  return {
    id,
    kind: "socket",
    label: `Worktop sockets, ${run} wall, ${count} in a row`,
    at: wall,
    y,
    facing: [front[0] - wall[0], front[1] - wall[1]],
    note: "Circuit 7. Position from the Oresi drawing; not in the flat's installation plan.",
  };
});

/** A connection Oresi needs behind the cabinets. */
const hookup = (
  id: string,
  kind: InstallKind,
  label: string,
  { run, at, y }: { run: RunId; at: number; y: number },
  note: string,
): InstallPoint => {
  const wall = onRun(run, at, 0);
  const front = onRun(run, at, 1);
  return { id, kind, label, at: wall, y, facing: [front[0] - wall[0], front[1] - wall[1]], note };
};

const hookupPoints: InstallPoint[] = [
  hookup("oresi-appliances", "socket", "Sockets behind the microwave, 3 in a row", HOOKUPS.appliances, "From the Oresi drawing, probably for the microwave, dishwasher and fridge. The flat's plan has a separate circuit for each: 5, 8 and 6."),
  hookup("oresi-sink-water", "water", "Sink water", HOOKUPS.sinkWater, "Oresi needs hot and cold water here. The pipes come out in the corner, 1.6 m away, so they have to be extended."),
  hookup("oresi-sink-waste", "water", "Sink waste", HOOKUPS.sinkWaste, "Oresi needs the waste here. It comes out in the corner at 285 mm, 1.6 m away, so there is about 215 mm of fall."),
  hookup("oresi-hob", "power", "Hob cable, 380 V", HOOKUPS.hob, "Circuit 4. Behind the corner cabinet, next to the oven."),
  hookup("oresi-oven", "socket", "Oven socket", HOOKUPS.oven, "Behind the corner cabinet, next to the oven."),
  hookup("oresi-hood", "socket", "Hood socket", HOOKUPS.hood, "Circuit 1. Inside the hood cabinet."),
  hookup("oresi-led-west", "power", "LED cable, west wall", HOOKUPS.ledWest, "Circuit 1. The order has a wall switch for the LED strips; decide where it goes."),
  hookup("oresi-led-north", "power", "LED cable, north wall", HOOKUPS.ledNorth, "Circuit 1. The order has a wall switch for the LED strips; decide where it goes."),
];

/** Where the cables of all kitchen circuits come out of the wall. */
export const KITCHEN_FEED: InstallPoint = {
  id: "kitchen-feed",
  kind: "power",
  label: "Kitchen cables",
  at: [665, 520],
  y: 300,
  facing: [0, 1],
  note: "Central connection of circuits 1 and 4 to 8, about 5 m of cable left on each. It ends up behind the corner cabinet; keep it reachable.",
};

/** Cable length left at the central connection, per circuit. */
export const CABLE_RESERVE = 5000;

const extraPoints: InstallPoint[] = [
  KITCHEN_FEED,
  { id: "kitchen-water", kind: "water", label: "Kitchen water", at: [73, 520], y: 480, facing: [0, 1], note: "Hot and cold, as built. The sink needs them 1.6 m further along the west wall." },
  { id: "kitchen-waste", kind: "water", label: "Kitchen waste", at: [110, 520], y: 285, facing: [0, 1], note: "As built. The sink is 1.6 m further along the west wall." },
  { id: "kitchen-duct", kind: "vent", label: "Hood duct", at: [360, 520], y: ROOM.height - 165, facing: [0, 1], note: "The hood is 1 m to the east. The duct runs through the top cabinets; Oresi adapts the ones above and beside the hood." },
  { id: "shower-water", kind: "water", label: "Shower water", at: [125, -2230], y: 1110, facing: [1, 0], note: "Mixer in the middle of the short wall." },
  { id: "washer", kind: "water", label: "Washing machine water and waste", at: [940, 270], y: 435, facing: [1, 0] },
  { id: "smoke", kind: "safety", label: "Smoke detector", at: [165, -3417], y: ROOM.height, note: "On the ceiling. Keep lamps at least 0.5 m away." },
  { id: "contact-entry", kind: "safety", label: "Front door contact", at: [170, -6400], y: 2050, facing: [0, 1] },
  { id: "contact-loggia", kind: "safety", label: "Loggia door contact", at: [5650, 3870], y: 2300, facing: [-1, 0] },
  { id: "contact-bedroom", kind: "safety", label: "Bedroom window contact", at: [7200, -1900], y: 2300, facing: [-1, 0] },
  { id: "boards", kind: "board", label: "Distribution boards", at: [665, -4800], y: 1700, facing: [-1, 0], note: "Power board and low-voltage board, one above the other." },
  { id: "intercom", kind: "board", label: "Video intercom", at: [665, -5230], y: 1450, facing: [-1, 0] },
  { id: "blind-west", kind: "power", label: "Outlet at the west window", at: [1427, 4786], y: 2300, note: "Electrical outlet outside, probably for a blind. Ask the developer." },
  { id: "blind-east", kind: "power", label: "Outlet at the east window", at: [4426, 4786], y: 2300, note: "Electrical outlet outside, probably for a blind. Ask the developer." },
  { id: "blind-loggia-north", kind: "power", label: "Loggia outlet, north", at: [5750, 177], y: 2300, note: "Electrical outlet outside, probably for a blind. Ask the developer." },
  { id: "blind-loggia-south", kind: "power", label: "Loggia outlet, south", at: [5750, 4277], y: 2300, note: "Electrical outlet outside, probably for a blind. Ask the developer." },
  { id: "blind-bedroom", kind: "power", label: "Outlet at the bedroom window", at: [7535, -2526], y: 2300, note: "Electrical outlet outside, probably for a blind. Ask the developer." },
  { id: "loggia-outdoor-socket", kind: "socket", label: "Loggia socket", at: [6050, 177], y: 650, facing: [0, 1], note: "Outdoor socket." },
  { id: "light-loggia", kind: "light", label: "Loggia light", at: [6451, 2271], y: 2450 },
  { id: "outside-tap", kind: "water", label: "Outside tap", at: [7789, -517], y: 600 },
];

export const INSTALL_POINTS: InstallPoint[] = [
  ...CEILING_LIGHTS.map((l): InstallPoint => ({ ...l, kind: "light", y: ROOM.height })),
  ...outletPoints,
  ...splashPoints,
  ...hookupPoints,
  ...extraPoints,
];

const PREFIX = "install:";
export const installSelection = (id: string) => `${PREFIX}${id}`;
export const installPointOf = (selectedId: string | null) =>
  selectedId?.startsWith(PREFIX)
    ? INSTALL_POINTS.find((p) => p.id === selectedId.slice(PREFIX.length))
    : undefined;

type CircuitEnd = {
  label: string;
  run: RunId;
  /** Position along the run and connection height. */
  at: number;
  y: number;
};

export type KitchenCircuit = {
  id: number;
  label: string;
  color: string;
  ends: Array<CircuitEnd & { point: [number, number]; cable: number }>;
};

/**
 * Cable from the feed along the walls: sideways, round the corner, then up.
 * World [x, y, z] mm; `lift` keeps parallel routes apart.
 */
export const circuitRoute = (
  { run, at, y }: CircuitEnd,
  lift = 0,
): Array<[number, number, number]> => {
  const [x, z] = onRun(run, at, 20);
  const [fx, fz] = [KITCHEN_FEED.at[0], KITCHEN_FEED.at[1] + 20];
  const level = (KITCHEN_FEED.y ?? 0) + lift;
  return [
    [fx, level, fz],
    ...(run === "west" ? [[20, level, fz] as [number, number, number]] : []),
    [x, level, z],
    [x, y, z],
  ];
};

const cableTo = (end: CircuitEnd): number => {
  const route = circuitRoute(end);
  return route.slice(1).reduce((sum, p, i) => {
    const q = route[i];
    return sum + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  }, 0);
};

/** One socket of the triple one behind the microwave; joined sockets are 71 mm apart. */
const applianceEnd = (label: string, socket: -1 | 0 | 1): CircuitEnd => ({
  ...HOOKUPS.appliances,
  label,
  at: HOOKUPS.appliances.at + socket * 71,
});

const circuit = (
  id: number,
  label: string,
  color: string,
  ends: CircuitEnd[],
): KitchenCircuit => ({
  id,
  label,
  color,
  ends: ends.map((e) => ({ ...e, point: onRun(e.run, e.at, 0), cable: cableTo(e) })),
});

/** Kitchen circuits, numbered as in the plan. */
export const KITCHEN_CIRCUITS: KitchenCircuit[] = [
  circuit(1, "Hood and worktop lighting", "#f2b705", [
    { label: "Hood", ...HOOKUPS.hood },
    { label: "LED, north wall", ...HOOKUPS.ledNorth },
    { label: "LED, west wall", ...HOOKUPS.ledWest },
  ]),
  circuit(4, "Cooker", "#e5484d", [
    { label: "Hob", ...HOOKUPS.hob },
    { label: "Oven", ...HOOKUPS.oven },
  ]),
  circuit(5, "Microwave oven", "#e5642d", [applianceEnd("Microwave", 0)]),
  circuit(6, "Fridge", "#38b6d8", [applianceEnd("Fridge", -1)]),
  circuit(
    7,
    "Worktop sockets",
    "#1f8fff",
    SPLASH_SOCKETS.map(({ run, at, y, count }) => ({
      label: `${count} sockets, ${run} wall`,
      run,
      at,
      y,
    })),
  ),
  circuit(8, "Dishwasher", "#35b56a", [applianceEnd("Dishwasher", 1)]),
];

/** From the legend of the installation plan. */
export const DRILLING_RULES: string[] = [
  "Plan dimensions run from the rough structure, without plaster, to the axis of the element.",
  "New sockets in reinforced concrete: holes up to 80 mm wide and 35 mm deep.",
  "Stay at least 150 mm from the edge of a door or window opening.",
  "A groove may damage one reinforcing bar at most.",
];
