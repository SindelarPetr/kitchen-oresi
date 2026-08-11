import type { RoomDef } from "../layout/types";

/**
 * Living/kitchen from plan `rozmery-v-byte` (unit Vačkov).
 *
 * Not a rectangle: the bathroom cuts the NW corner.
 * Bounding box 5650 × 4450 mm; kitchen north wall at z = 520
 * (plan: 3930 mm up from the south wall); fridge return at x = 1970.
 *
 * Coords: x → east, z → south (z = 0 at the north extent).
 */
const W = 5650;
const D = 4450;
const KITCHEN_DEPTH = 3930; // west wall / kitchen run length
const JOG_Z = D - KITCHEN_DEPTH; // 520 — north face of kitchen wall
const JOG_X = 1970; // east face of fridge / bathroom return

export const ROOM: RoomDef = {
  width: W,
  depth: D,
  height: 2500,
  wallThickness: 115,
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
    },
    {
      // South terrace wall — east → west (opening.x from SE corner)
      id: "south",
      origin: [W, D],
      along: [-1, 0],
      outward: [0, -1],
      length: W,
      rotationY: Math.PI,
    },
    {
      // East wall to balcony — north → south
      id: "east",
      origin: [W, 0],
      along: [0, 1],
      outward: [-1, 0],
      length: D,
      rotationY: -Math.PI / 2,
    },
    {
      // Main north wall (living) — west→east from fridge return to NE
      id: "north",
      origin: [JOG_X, 0],
      along: [1, 0],
      outward: [0, 1],
      length: W - JOG_X,
      rotationY: 0,
    },
    {
      // Kitchen north wall (against bathroom) — west → east
      id: "north-kitchen",
      origin: [0, JOG_Z],
      along: [1, 0],
      outward: [0, 1],
      length: JOG_X,
      rotationY: 0,
    },
    {
      // Fridge / bathroom return — north → south
      id: "jog",
      origin: [JOG_X, 0],
      along: [0, 1],
      outward: [-1, 0],
      length: JOG_Z,
      rotationY: -Math.PI / 2,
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
  ],
  sockets: [],
  // Dining set omitted for now
  furniture: [],
};
