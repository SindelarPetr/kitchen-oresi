import type { WallId } from "./types";
import { wallFrame } from "./walls";
import { ROOM } from "./room";

/**
 * Permanent fittings of the finished flat: heating, bathroom, services.
 *
 * Sources
 *   plan  — measured in the vector plan (washbasin, WC, ladder radiator,
 *           shower footprint, false walls)
 *   photo — measured in the photos of the finished flat, with the camera
 *           fitted to known plan corners; about ±50 mm, ±100 mm where noted
 *   inst  — dimensioned in the installation plan (`docs/plans/instalace-bytu.pdf`),
 *           from the rough structure without plaster to the element's axis
 */

/** `at` is the middle of the fixture's back, on the wall face [x, z] mm. */
type OnWall = {
  id: string;
  wall: WallId;
  at: [number, number];
  /** On the other side of the partition, facing away from the wall's room. */
  back?: boolean;
};

export type OutletKind = "socket" | "data" | "switch";

/** Free-standing body; `depth` is the reach into the room, wall gap included. */
type Body = { width: number; depth: number };
type Heater = Body & { bottom: number; height: number };
type Hatch = { width: number; bottom: number; height: number };
/** Small item centred at height `y`. */
type Point = { y: number };

type FixtureSpecs = {
  "panel-radiator": Heater;
  "ladder-radiator": Heater;
  convector: Heater;
  /** Walk-in: a tray and one fixed glass `pane` of this width, open beside it. */
  shower: Body & { height: number; glassTop: number; pane: number };
  "false-wall": Body & { height: number };
  /** Washbasin on a wall-hung cabinet whose lower edge is at `cabinet`. */
  basin: Body & { top: number; cabinet: number };
  toilet: Body & { top: number };
  /** Mixer with a riser, a rain head and a hand shower. */
  "shower-mixer": Point;
  "flush-plate": Point;
  "bidet-spray": Point;
  intercom: Point;
  "wall-valve": Point;
  "waste-outlet": Point;
  "cable-outlet": Point;
  outlets: Point & { label: string; rows: OutletKind[][]; note?: string };
  pipe: Point & { diameter: number; length: number };
  "service-door": Hatch;
  "tiled-hatch": Hatch;
};

export type FixtureKind = keyof FixtureSpecs;
export type FixtureOf<K extends FixtureKind> = {
  [P in K]: OnWall & { kind: P } & FixtureSpecs[P];
}[K];
export type Fixture = FixtureOf<FixtureKind>;

/** Lowest edge of a fixture (mm); above a cut wall it is not drawn. */
export const fixtureBottom = (f: Fixture): number =>
  "y" in f ? f.y : "bottom" in f ? f.bottom : 0;

const BATH_BACK = 145; // tiled face behind the WC and washbasin
const BATH_EAST = 1855;
const SHAFT_EAST = 940;
const SHAFT_NORTH = -195;
const SHOWER_X = 125;
const SHOWER_FRONT = -1855;
const BATH_NORTH = -2605;
/** Glass on the mixer's side; the rest of the front stays open. */
const SHOWER_GLASS = 880;
const BATH_SOUTH = 405;
/** Height of a wall tile. */
export const TILE_ROW = 300;
/** Tiles start whole at the top of the wall; the row at the floor is cut to this. */
export const CUT_ROW = ROOM.height % TILE_ROW;
/** On the joint nearest to the 1.2 m seen in the photos. */
const LEDGE = CUT_ROW + 3 * TILE_ROW;

export const FIXTURES: Fixture[] = [
  // Heating — inst, heights from the photos
  { id: "living-convector", kind: "convector", wall: "east", at: [5620, 1832], width: 2000, depth: 180, bottom: 100, height: 170 },
  { id: "living-radiator", kind: "panel-radiator", wall: "south", at: [3800, 4450], width: 900, depth: 140, bottom: 150, height: 300 },
  { id: "kitchen-radiator", kind: "panel-radiator", wall: "south", at: [1150, 4450], width: 500, depth: 140, bottom: 150, height: 300 },

  // Living room outlets — inst, heights from the photos
  { id: "living-row", kind: "outlets", label: "TV row", wall: "north", at: [5090, 0], y: 285, rows: [["data", "data", "socket", "socket", "socket"]], note: "3 sockets, TV and data. Measured in the photo; the plan has the middle at x 4970." },
  { id: "living-door-switch", kind: "outlets", label: "Switches by the living room door", wall: "north", at: [3123, 0], y: 1130, rows: [["switch", "switch"]], note: "Two-way switch for the hall, serial switch for the living room and dining lights." },
  { id: "living-door-socket", kind: "outlets", label: "Socket by the living room door", wall: "north", at: [3123, 0], y: 290, rows: [["socket"]] },
  { id: "loggia-switch", kind: "outlets", label: "Loggia light switch", wall: "south", at: [5372, 4450], y: 1080, rows: [["switch"]] },
  { id: "loggia-socket", kind: "outlets", label: "Double socket by the loggia", wall: "south", at: [5322, 4450], y: 310, rows: [["socket", "socket"]] },
  { id: "south-socket", kind: "outlets", label: "Double socket between the windows", wall: "south", at: [1850, 4450], y: 300, rows: [["socket", "socket"]] },
  // Kitchen services, all coming out of the shaft wall — photo
  { id: "kitchen-water-1", kind: "pipe", wall: "north-kitchen", at: [76, 520], y: 525, diameter: 45, length: 260 },
  { id: "kitchen-water-2", kind: "pipe", wall: "north-kitchen", at: [70, 520], y: 440, diameter: 45, length: 260 },
  { id: "kitchen-waste", kind: "pipe", wall: "north-kitchen", at: [110, 520], y: 285, diameter: 50, length: 260 },
  // About 340 long today; shortened so it ends inside the top corner cabinet
  { id: "kitchen-duct", kind: "pipe", wall: "north-kitchen", at: [360, 520], y: ROOM.height - 165, diameter: 180, length: 220 },
  { id: "kitchen-cable", kind: "cable-outlet", wall: "north-kitchen", at: [665, 520], y: 300 },

  // Bathroom — plan positions, heights from the photos. Only a corner of the
  // washbasin cabinet is in a photo; its height and two drawers are assumed.
  { id: "bath-false-wall", kind: "false-wall", wall: "bath-west", at: [0, (SHAFT_NORTH + SHOWER_FRONT) / 2], width: SHAFT_NORTH - SHOWER_FRONT, depth: BATH_BACK, height: LEDGE },
  { id: "bath-toilet", kind: "toilet", wall: "bath-west", at: [BATH_BACK, -674], width: 370, depth: 535, top: 420 },
  { id: "bath-flush", kind: "flush-plate", wall: "bath-west", at: [BATH_BACK, -674], y: LEDGE - 100 },
  { id: "bath-bidet", kind: "bidet-spray", wall: "bath-west", at: [BATH_BACK, -290], y: 650 },
  { id: "bath-basin", kind: "basin", wall: "bath-west", at: [BATH_BACK, -1348], width: 550, depth: 490, top: 850, cabinet: 330 },
  { id: "bath-shower", kind: "shower", wall: "bath-north", at: [(SHOWER_X + BATH_EAST) / 2, BATH_NORTH], width: BATH_EAST - SHOWER_X, depth: SHOWER_FRONT - BATH_NORTH, height: 60, glassTop: 2000, pane: SHOWER_GLASS },
  // Middle of the short wall, across from the bathroom door
  { id: "bath-mixer", kind: "shower-mixer", wall: "bath-tub-wall", at: [SHOWER_X, (BATH_NORTH + SHOWER_FRONT) / 2], y: 1110 },
  { id: "bath-ladder", kind: "ladder-radiator", wall: "bath-east", at: [BATH_EAST, -500], width: 450, depth: 105, bottom: 200, height: 1600 },
  // Washing machine niche
  { id: "washer-tap", kind: "wall-valve", wall: "shaft-east", at: [SHAFT_EAST, 320], y: 460 },
  { id: "washer-waste", kind: "waste-outlet", wall: "shaft-east", at: [SHAFT_EAST, 220], y: 410 },
  { id: "washer-socket", kind: "outlets", label: "Washing machine sockets", wall: "shaft-east", at: [SHAFT_EAST, 30], y: 510, rows: [["socket", "socket"]] },
  { id: "shaft-hatch", kind: "tiled-hatch", wall: "shaft-east", at: [SHAFT_EAST, 245], width: 300, bottom: LEDGE, height: TILE_ROW },

  // Bedroom — photo
  { id: "bedroom-radiator", kind: "panel-radiator", wall: "bed-east", at: [7200, -1930], width: 1100, depth: 140, bottom: 150, height: 300 },
  { id: "bedroom-block", kind: "outlets", label: "Bedroom TV and data", wall: "bed-east", at: [7200, -2950], y: 340, rows: [["data", "data"], ["socket", "socket"]] },
  { id: "bedroom-socket-east", kind: "outlets", label: "Bedroom socket, east", wall: "bed-south-east", at: [6951, -250], y: 310, rows: [["socket", "socket"]] },
  { id: "bedroom-socket-west", kind: "outlets", label: "Bedroom socket, west", wall: "bed-south", at: [4041, -250], y: 310, rows: [["socket", "socket", "socket"]], note: "Three sockets in the photo; the plan shows two." },
  { id: "bedroom-door-switch", kind: "outlets", label: "Bedroom switch", wall: "bed-jog", at: [3376, -2150], y: 1100, rows: [["switch"]] },
  { id: "bedroom-door-socket", kind: "outlets", label: "Socket by the bedroom door", wall: "bed-jog", at: [3376, -2150], y: 300, rows: [["socket"]] },

  // Hall side of two partitions — inst, heights assumed
  { id: "hall-cross-switch", kind: "outlets", label: "Hall switch by the bedroom", wall: "bed-west-north", at: [3075, -2230], back: true, y: 1100, rows: [["switch"]], note: "Cross switch; the hall light works from three places." },
  { id: "hall-socket", kind: "outlets", label: "Hall socket", wall: "bed-west-north", at: [3075, -2230], back: true, y: 300, rows: [["socket"]] },
  { id: "hall-living-switch", kind: "outlets", label: "Hall switch by the living room", wall: "north", at: [3123, -115], back: true, y: 1100, rows: [["switch"]], note: "Two-way switch." },
  // Entrance — photo
  { id: "hall-services-low", kind: "service-door", wall: "corridor-box", at: [665, -4800], width: 450, bottom: 1080, height: 490 },
  { id: "hall-services-high", kind: "service-door", wall: "corridor-box", at: [665, -4800], width: 450, bottom: 1600, height: 850 },
  { id: "hall-intercom", kind: "intercom", wall: "corridor-box", at: [665, -5230], y: 1450 },
  { id: "hall-switch", kind: "outlets", label: "Entrance switch", note: "Two-way switch by the front door.", wall: "entry-north", at: [-530, -6400], y: 1100, rows: [["switch"]] },
];

/** Vertical tiled surface; the room is on the right-hand side of from → to. */
export type TileFace = {
  id: string;
  /** Cut at the height of this wall. */
  wall: WallId;
  from: [number, number];
  to: [number, number];
  bottom: number;
  top: number;
};

const bathDoor = ROOM.openings.find((o) => o.id === "bath-door")!;
const doorZ0 = BATH_NORTH + bathDoor.x;
const doorZ1 = doorZ0 + bathDoor.width;

/** 600 × 300 wall tiles over the whole height of the walls, stacked joints. */
export const TILE_FACES: TileFace[] = [
  { id: "north", wall: "bath-north", from: [SHOWER_X, BATH_NORTH], to: [BATH_EAST, BATH_NORTH], bottom: 0, top: ROOM.height },
  { id: "east-a", wall: "bath-east", from: [BATH_EAST, BATH_NORTH], to: [BATH_EAST, doorZ0], bottom: 0, top: ROOM.height },
  { id: "east-door", wall: "bath-east", from: [BATH_EAST, doorZ0], to: [BATH_EAST, doorZ1], bottom: bathDoor.height, top: ROOM.height },
  { id: "east-b", wall: "bath-east", from: [BATH_EAST, doorZ1], to: [BATH_EAST, BATH_SOUTH], bottom: 0, top: ROOM.height },
  { id: "south", wall: "north-kitchen", from: [BATH_EAST, BATH_SOUTH], to: [SHAFT_EAST, BATH_SOUTH], bottom: 0, top: ROOM.height },
  { id: "shaft-east", wall: "shaft-east", from: [SHAFT_EAST, BATH_SOUTH], to: [SHAFT_EAST, SHAFT_NORTH], bottom: 0, top: ROOM.height },
  { id: "shaft-north", wall: "shaft-north", from: [SHAFT_EAST, SHAFT_NORTH], to: [0, SHAFT_NORTH], bottom: 0, top: ROOM.height },
  { id: "false-wall", wall: "bath-west", from: [BATH_BACK, SHAFT_NORTH], to: [BATH_BACK, SHOWER_FRONT], bottom: 0, top: LEDGE },
  { id: "west", wall: "bath-west", from: [0, SHAFT_NORTH], to: [0, SHOWER_FRONT], bottom: LEDGE, top: ROOM.height },
  { id: "shower-end", wall: "bath-tub-wall", from: [0, SHOWER_FRONT], to: [SHOWER_X, SHOWER_FRONT], bottom: 0, top: ROOM.height },
  { id: "shower-west", wall: "bath-tub-wall", from: [SHOWER_X, SHOWER_FRONT], to: [SHOWER_X, BATH_NORTH], bottom: 0, top: ROOM.height },
];

/** Glass in front of the shower, in the way of the person. */
export const SHOWER_PANE = {
  minX: SHOWER_X,
  maxX: SHOWER_X + SHOWER_GLASS,
  minZ: SHOWER_FRONT - 40,
  maxZ: SHOWER_FRONT,
};

export type FixtureOutline = {
  id: string;
  kind: FixtureKind;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

/** Floor outlines (mm) of everything that takes up space in a room. */
export const FIXTURE_OUTLINES: FixtureOutline[] = FIXTURES.flatMap((f) => {
  if (!("depth" in f)) return [];
  const { along, outward } = wallFrame(f.wall);
  const xs = [-1, 1].flatMap((s) =>
    [0, f.depth].map((d) => f.at[0] + (along[0] * s * f.width) / 2 + outward[0] * d),
  );
  const zs = [-1, 1].flatMap((s) =>
    [0, f.depth].map((d) => f.at[1] + (along[1] * s * f.width) / 2 + outward[1] * d),
  );
  return [
    {
      id: f.id,
      kind: f.kind,
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minZ: Math.min(...zs),
      maxZ: Math.max(...zs),
    },
  ];
});
