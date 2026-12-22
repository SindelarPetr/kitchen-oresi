import type { RoomDef, WallSegment } from "./types";

/**
 * Full Vačkov apartment, measured from the vector linework of plan
 * `docs/plans/rozmery-v-byte.pdf` (drawn 1:50) and checked against its printed dimensions.
 *
 * Frame (mm):
 *   x = 0 at the west kitchen inner face, east is positive
 *   z = 0 at the living north inner face, south is positive
 *
 * North wing (negative z):
 *   Entrance corridor 1630 × 3680, running north past the bedroom to the
 *   front door, then opening east into the hall (2835 to the bathroom side).
 *   Hall 1105 wide by the bedroom door, 1705 wide by the living door.
 *   Bedroom 4010 / 3410 × 3575.
 *   Bathroom 1855 wide, with a closed shaft in its south-west corner.
 *
 * Wall mass grows opposite `outward` (outward = into the room it faces).
 */
type Point = [number, number];

const W = 5650;
const D = 4450;
const JOG_Z = 520;
const JOG_X = 1970;

const PARTITION = 115;
const WEST_EXT = 300;
const EXT = 250;
const ENTRY_EXT = 200;
const LOGGIA_WALL = 200;

// Entrance corridor
const CORRIDOR_X0 = -865;
const CORRIDOR_X1 = 765; // 1630 wide
const CORRIDOR_Z0 = -6400;
const CORRIDOR_Z1 = -2720; // 3680 long
/** Shallow 100 × 800 partition box on the corridor's east wall. */
const BOX_X = 665;
const BOX_Z0 = -5315;
const BOX_Z1 = -4515;

// Hall and bedroom
const NORTH_Z = -3825; // shared north inner face
const HALL_Z1 = -PARTITION;
const HALL_X_NARROW = 3075;
const HALL_X_WIDE = 3675;
const HALL_JOG_Z = -2035;
const BED_X_NARROW = HALL_X_NARROW + PARTITION; // 3190
const BED_X_WIDE = HALL_X_WIDE + PARTITION; // 3790
const BED_JOG_Z = HALL_JOG_Z - PARTITION; // -2150
const BED_X1 = 7200;
const BED_Z1 = -250;

// Bathroom
const BATH_X1 = JOG_X - PARTITION; // 1855
const BATH_Z0 = CORRIDOR_Z1 + PARTITION; // -2605
const BATH_Z1 = JOG_Z - PARTITION; // 405
/** 125 mm false wall at the west end of the bathtub. */
const TUB_WALL_X = 125;
const TUB_WALL_Z1 = -1855;
const SHAFT_X1 = 940;
const SHAFT_Z0 = -195;

/**
 * Wall along the inner face `from` → `to`. The room it faces is on the
 * right-hand side of that direction (west → east faces south).
 */
const wall = (
  id: string,
  from: Point,
  to: Point,
  thickness: number,
): WallSegment => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const along: Point = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  // `+ 0` turns -0 into 0
  const outward: Point = [-along[1] + 0, along[0] + 0];
  return {
    id,
    origin: from,
    along,
    outward,
    length,
    rotationY: Math.atan2(outward[0], outward[1]),
    thickness,
  };
};

const livingFootprint: Point[] = [
  [0, JOG_Z],
  [0, D],
  [W, D],
  [W, 0],
  [JOG_X, 0],
  [JOG_X, JOG_Z],
];

const bathroomFootprint: Point[] = [
  [TUB_WALL_X, BATH_Z0],
  [BATH_X1, BATH_Z0],
  [BATH_X1, BATH_Z1],
  [SHAFT_X1, BATH_Z1],
  [SHAFT_X1, SHAFT_Z0],
  [0, SHAFT_Z0],
  [0, TUB_WALL_Z1],
  [TUB_WALL_X, TUB_WALL_Z1],
];

/** Entrance corridor and hall are one open space. */
const hallFootprint: Point[] = [
  [CORRIDOR_X0, CORRIDOR_Z0],
  [CORRIDOR_X1, CORRIDOR_Z0],
  [CORRIDOR_X1, BOX_Z0],
  [BOX_X, BOX_Z0],
  [BOX_X, BOX_Z1],
  [CORRIDOR_X1, BOX_Z1],
  [CORRIDOR_X1, NORTH_Z],
  [HALL_X_NARROW, NORTH_Z],
  [HALL_X_NARROW, HALL_JOG_Z],
  [HALL_X_WIDE, HALL_JOG_Z],
  [HALL_X_WIDE, HALL_Z1],
  [JOG_X, HALL_Z1],
  [JOG_X, CORRIDOR_Z1],
  [CORRIDOR_X0, CORRIDOR_Z1],
];

const bedroomFootprint: Point[] = [
  [BED_X_NARROW, NORTH_Z],
  [BED_X1, NORTH_Z],
  [BED_X1, BED_Z1],
  [BED_X_WIDE, BED_Z1],
  [BED_X_WIDE, BED_JOG_Z],
  [BED_X_NARROW, BED_JOG_Z],
];

export const ROOM: RoomDef = {
  width: W,
  depth: D,
  // Measured for the kitchen: 2654 to 2670; the lower end is what has to fit
  height: 2654,
  bounds: {
    minX: CORRIDOR_X0,
    minZ: CORRIDOR_Z0,
    maxX: BED_X1,
    maxZ: D,
  },
  wallThickness: PARTITION,
  footprint: livingFootprint,
  rooms: [
    {
      id: "living",
      label: "Living / kitchen",
      size: "5650 × 4450",
      labelAt: [2800, 1750],
      footprint: livingFootprint,
    },
    {
      id: "bathroom",
      label: "Bathroom",
      size: "1855 wide",
      labelAt: [1220, -1000],
      ceiling: 2400,
      footprint: bathroomFootprint,
    },
    {
      id: "hall",
      label: "Entrance / hall",
      size: "1630 × 3680",
      labelAt: [-100, -3930],
      footprint: hallFootprint,
    },
    {
      id: "bedroom",
      label: "Bedroom",
      size: "4010 × 3575",
      // On the free floor between the bed and the wardrobe
      labelAt: [5900, -2820],
      footprint: bedroomFootprint,
    },
  ],
  walls: [
    // Living / kitchen
    wall("west", [0, D], [0, JOG_Z], WEST_EXT),
    wall("south", [W, D], [0, D], EXT),
    wall("east", [W, 0], [W, D], LOGGIA_WALL),
    wall("north", [JOG_X, 0], [W, 0], PARTITION),
    wall("north-kitchen", [0, JOG_Z], [JOG_X, JOG_Z], PARTITION),

    // Entrance corridor
    wall(
      "entry-north",
      [CORRIDOR_X0 - EXT, CORRIDOR_Z0],
      [CORRIDOR_X1 + ENTRY_EXT, CORRIDOR_Z0],
      ENTRY_EXT,
    ),
    wall(
      "corridor-west",
      [CORRIDOR_X0, CORRIDOR_Z1 + EXT],
      [CORRIDOR_X0, CORRIDOR_Z0],
      EXT,
    ),
    wall("corridor-south", [0, CORRIDOR_Z1], [CORRIDOR_X0, CORRIDOR_Z1], EXT),
    wall(
      "corridor-east",
      [CORRIDOR_X1, CORRIDOR_Z0],
      [CORRIDOR_X1, NORTH_Z - EXT],
      ENTRY_EXT,
    ),
    wall("corridor-box", [BOX_X, BOX_Z0], [BOX_X, BOX_Z1], CORRIDOR_X1 - BOX_X),

    // Hall and bedroom
    wall("wing-north", [CORRIDOR_X1, NORTH_Z], [BED_X1 + EXT, NORTH_Z], EXT),
    wall("bed-east", [BED_X1, NORTH_Z], [BED_X1, BED_Z1], EXT),
    wall("bed-south-east", [BED_X1 + EXT, BED_Z1], [W, BED_Z1], EXT),
    // Backs onto the living north wall: 135 + 115 = the plan's 250
    wall("bed-south", [W, BED_Z1], [HALL_X_WIDE, BED_Z1], EXT - PARTITION),
    wall(
      "bed-west-north",
      [BED_X_NARROW, BED_JOG_Z],
      [BED_X_NARROW, NORTH_Z],
      PARTITION,
    ),
    wall(
      "bed-jog",
      [BED_X_WIDE, BED_JOG_Z],
      [HALL_X_NARROW, BED_JOG_Z],
      PARTITION,
    ),
    wall(
      "bed-west-south",
      [BED_X_WIDE, BED_Z1],
      [BED_X_WIDE, HALL_JOG_Z],
      PARTITION,
    ),

    // Bathroom
    wall("bath-west", [0, JOG_Z], [0, CORRIDOR_Z1 + EXT], WEST_EXT),
    wall("bath-north", [0, BATH_Z0], [JOG_X, BATH_Z0], PARTITION),
    wall("bath-east", [BATH_X1, BATH_Z0], [BATH_X1, BATH_Z1], PARTITION),
    wall(
      "bath-tub-wall",
      [TUB_WALL_X, TUB_WALL_Z1],
      [TUB_WALL_X, BATH_Z0],
      TUB_WALL_X,
    ),
    wall("shaft-north", [SHAFT_X1, SHAFT_Z0], [0, SHAFT_Z0], PARTITION),
    wall(
      "shaft-east",
      [SHAFT_X1, BATH_Z1],
      [SHAFT_X1, SHAFT_Z0 + PARTITION],
      PARTITION,
    ),
  ],
  openings: [
    {
      kind: "window",
      id: "south-window-west",
      type: "casement-1",
      wall: "south",
      x: W - 1600,
      width: 900,
      height: 1575,
      sillHeight: 600,
    },
    {
      kind: "window",
      id: "south-window-east",
      type: "casement-2",
      wall: "south",
      x: W - 4600,
      width: 1600,
      height: 1575,
      sillHeight: 600,
      paneRatio: [3, 2],
    },
    {
      kind: "door",
      id: "north-door",
      wall: "north",
      x: 2100 - JOG_X,
      width: 800,
      height: 2100,
      swing: "in-left",
      glassStrip: true,
    },
    {
      kind: "window",
      // Fixed glazing down to the floor (photos)
      id: "east-window-north",
      type: "casement-1",
      wall: "east",
      x: 200,
      width: 1670,
      height: 2400,
      sillHeight: 0,
    },
    {
      kind: "window",
      id: "east-window-south",
      type: "casement-1",
      wall: "east",
      x: 1870,
      width: 1600,
      height: 2400,
      sillHeight: 0,
    },
    {
      kind: "door",
      id: "east-door-loggia",
      wall: "east",
      x: 3470,
      width: 800,
      height: 2400,
      swing: "in-left",
      glazed: true,
    },
    {
      kind: "door",
      id: "entry-door",
      wall: "entry-north",
      x: -280 - (CORRIDOR_X0 - EXT),
      width: 900,
      height: 2100,
      swing: "in-right",
      exterior: true,
    },
    {
      kind: "door",
      id: "bath-door",
      wall: "bath-east",
      x: -1705 - BATH_Z0,
      width: 700,
      height: 2100,
      swing: "in-left",
    },
    {
      // Wall runs south → north; the leaf hangs on the north jamb
      kind: "door",
      id: "bed-door",
      wall: "bed-west-north",
      x: 150,
      width: 800,
      height: 2100,
      swing: "in-right",
    },
    {
      kind: "window",
      id: "bed-window-east",
      type: "casement-2",
      wall: "bed-east",
      x: 1125,
      width: 1600,
      height: 1800,
      sillHeight: 600,
    },
  ],
};
