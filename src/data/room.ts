import type { RoomDef } from "../layout/types";

/**
 * Living/kitchen from plan `rozmery-v-byte` (unit Vačkov).
 *
 * Not a rectangle: the bathroom cuts the NW corner.
 * Bounding box 5650 × 4450 mm; kitchen north wall at z = 520
 * (plan: 3930 mm up from the south wall); fridge return at x = 1970.
 *
 * Wall thicknesses from the plan (inner-face footprint; mass grows outward):
 *   west 300 · south 250 (+ 200 façade outside, not modelled) · east 250
 *   north / north-kitchen / jog 115 (interior partitions)
 *
 * Coords: x → east, z → south (z = 0 at the north extent).
 */
const W = 5650;
const D = 4450;
const KITCHEN_DEPTH = 3930; // west wall / kitchen run length
const JOG_Z = D - KITCHEN_DEPTH; // 520 — north face of kitchen wall
const JOG_X = 1970; // east face of fridge / bathroom return

const PARTITION = 115;
const WEST_EXT = 300;
const SOUTH_EXT = 250; // structural leaf; plan also shows 200 mm ETICS outside
const EAST_EXT = 250; // living → balcony partition

export const ROOM: RoomDef = {
  width: W,
  depth: D,
  height: 2500,
  wallThickness: PARTITION,
  // CCW from SW corner when viewed from above (x right, z down)
  footprint: [
    [0, JOG_Z], // NW of kitchen (after bathroom cutout)
    [0, D], // SW
    [W, D], // SE
    [W, 0], // NE
    [JOG_X, 0], // north wall to fridge return
    [JOG_X, JOG_Z], // down return wall
  ],
  walls: [
    {
      // West kitchen wall — south → north along the run
      id: "west",
      origin: [0, D],
      along: [0, -1],
      outward: [1, 0],
      length: KITCHEN_DEPTH,
      rotationY: Math.PI / 2,
      thickness: WEST_EXT,
    },
    {
      // South terrace wall — east → west (opening.x from SE corner)
      id: "south",
      origin: [W, D],
      along: [-1, 0],
      outward: [0, -1],
      length: W,
      rotationY: Math.PI,
      thickness: SOUTH_EXT,
    },
    {
      // East wall to balcony — north → south
      id: "east",
      origin: [W, 0],
      along: [0, 1],
      outward: [-1, 0],
      length: D,
      rotationY: -Math.PI / 2,
      thickness: EAST_EXT,
    },
    {
      // Main north wall (living) — west→east from fridge return to NE
      id: "north",
      origin: [JOG_X, 0],
      along: [1, 0],
      outward: [0, 1],
      length: W - JOG_X,
      rotationY: 0,
      thickness: PARTITION,
    },
    {
      // Kitchen north wall (against bathroom) — west → east
      id: "north-kitchen",
      origin: [0, JOG_Z],
      along: [1, 0],
      outward: [0, 1],
      length: JOG_X,
      rotationY: 0,
      thickness: PARTITION,
    },
    {
      // Fridge / bathroom return — north → south
      id: "jog",
      origin: [JOG_X, 0],
      along: [0, 1],
      outward: [-1, 0],
      length: JOG_Z,
      rotationY: -Math.PI / 2,
      thickness: PARTITION,
    },
  ],
  openings: [
    /**
     * South wall openings from plan (west → east along interior):
     *   solid 700 · window 900 · pier 1400 · window 1600 · solid 1050  (= 5650)
     * South `x` runs east→west from the SE corner: local x = W - endFromWest.
     */
    {
      kind: "window",
      id: "south-window-west",
      type: "casement-1",
      wall: "south",
      // from west 700–1600 — closer to the kitchen (west wall)
      x: W - 1600,
      width: 900,
      height: 1575, // ~25% shorter than full-height 2100
      sillHeight: 600,
    },
    {
      kind: "window",
      id: "south-window-east",
      type: "casement-2",
      wall: "south",
      // from west 3000–4600 — 2:3 split, smaller pane toward kitchen (west / +local X)
      x: W - 4600,
      width: 1600,
      height: 1575, // ~25% shorter than full-height 2100
      sillHeight: 600,
      paneRatio: [3, 2],
    },
    // Door to hall — on main north wall (local x from jog at 1970)
    {
      kind: "door",
      id: "north-door",
      wall: "north",
      x: 2100 - JOG_X, // ~130 mm past the fridge return
      width: 800,
      height: 2100,
      swing: "in-left",
    },
    /**
     * East wall to the loggia (north → south along interior, 4450):
     *   solid 200 · window 1670 · window 1600 · glass door 800 · solid 180
     * Single-pane windows on a 600 mm sill; door leaf swings in from the
     * north jamb. Window heads line up with the 2400 mm loggia door.
     */
    {
      kind: "window",
      id: "east-window-north",
      type: "casement-1",
      wall: "east",
      x: 200,
      width: 1670,
      height: 1800,
      sillHeight: 600,
    },
    {
      kind: "window",
      id: "east-window-south",
      type: "casement-1",
      wall: "east",
      x: 1870,
      width: 1600,
      height: 1800,
      sillHeight: 600,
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
  ],
  sockets: [],
  // Dining set omitted for now
  furniture: [],
};
