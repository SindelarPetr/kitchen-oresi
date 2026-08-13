import {
  FRIDGE_COLUMN_HEIGHT,
  TALL_CARCASS_HEIGHT,
  TOP_CABINET_HEIGHT,
  WALL_CABINET_HEIGHT,
} from "../units";

export type FrontType =
  | "door"
  | "doubleDoor"
  | "dropDoor"
  | "drawers"
  | "stackedDoors"
  | "open"
  | "applianceFront"
  | "none";

export type CabinetKind = "base" | "wall" | "tall";

export type FrontSpec =
  | { type: "door" }
  | { type: "doubleDoor" }
  /** Bottom-hinged panel (dishwasher, etc.). */
  | { type: "dropDoor" }
  | {
      type: "drawers";
      splits: number[];
      contents?: "trash";
      /** Fixed mid plank on each drawer front / tray (e.g. corner singles). */
      divider?: "mid-plank";
      /**
       * Inner accessory in the top drawer (index 0). Cutlery: small tray that
       * only opens after the main drawer is pulled out.
       */
      insert?: "cutlery";
    }
  /** Vertically stacked hinged panels (e.g. built-in fridge + freezer). */
  | { type: "stackedDoors"; splits: number[] }
  | { type: "open"; shelves: number }
  | { type: "applianceFront" }
  | { type: "none" };

export type CabinetDef = {
  id: string;
  label: string;
  kind: CabinetKind;
  width: number;
  depth: number;
  height: number;
  front: FrontSpec;
  cutout?: "sink" | "hob";
  isCorner?: boolean;
  /**
   * Corner units only: total length of the blind return leg measured from the
   * wall, so it butts the neighbouring run instead of stopping short.
   */
  cornerReturn?: number;
  /**
   * Which end of the run-local width the return leg sits on.
   * Defaults to `"start"` (west end on the north-kitchen run).
   */
  cornerReturnSide?: "start" | "end";
};

export const CABINETS: Record<string, CabinetDef> = {
  "base-corner-900": {
    id: "base-corner-900",
    label: "Base Corner Drawers 900",
    kind: "base",
    width: 900,
    depth: 560,
    height: 720,
    // Two pull-outs per face — upper + lower (north + west return)
    front: { type: "drawers", splits: [1, 1] },
    isCorner: true,
    // West run ends at 3015 (incl. 15 mm filler) of 3930 → leg 915 to butt cleanly
    cornerReturn: 915,
  },
  /** Shorter north face — frees a bay between hob and the tall oven column. */
  "base-corner-600": {
    id: "base-corner-600",
    label: "Base Corner Drawers 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
    isCorner: true,
    // West run ends at 3015 (incl. 15 mm filler) of 3930 → leg 915 to butt cleanly
    cornerReturn: 915,
  },
  "base-sink-800": {
    id: "base-sink-800",
    label: "Base Sink 800",
    kind: "base",
    width: 800,
    depth: 560,
    height: 720,
    // Full-height pull-out with waste bins under the bowl
    front: { type: "drawers", splits: [1], contents: "trash" },
    cutout: "sink",
  },
  "base-sink-600": {
    id: "base-sink-600",
    label: "Base Sink 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1], contents: "trash" },
    cutout: "sink",
  },
  // 470: north run to the jog interior face (1970).
  // 585: through the 115 mm wall to the outer face (2085).
  "base-drawers-470": {
    id: "base-drawers-470",
    label: "Base Drawers 470",
    kind: "base",
    width: 470,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 2, 2] },
  },
  "base-drawers-585": {
    id: "base-drawers-585",
    label: "Base Drawers 585",
    kind: "base",
    width: 585,
    depth: 560,
    height: 720,
    // Bottom → top: deep pot drawer (~67%) + upper (~33%)
    front: { type: "drawers", splits: [2, 1] },
  },
  "base-drawers-800": {
    id: "base-drawers-800",
    label: "Base Drawers 800",
    kind: "base",
    width: 800,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 2, 2] },
  },
  "base-drawers-600": {
    id: "base-drawers-600",
    label: "Base Drawers 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    // Double bank; top drawer carries a nested cutlery tray
    front: { type: "drawers", splits: [1, 1], insert: "cutlery" },
  },
  "base-drawers-450": {
    id: "base-drawers-450",
    label: "Base Drawers 450",
    kind: "base",
    width: 450,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 2, 2] },
  },
  /** Narrow bay left of the 800 sink in the single-column layout. */
  "base-drawers-400": {
    id: "base-drawers-400",
    label: "Base Drawers 400",
    kind: "base",
    width: 400,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1], insert: "cutlery" },
  },
  "base-drawers-300": {
    id: "base-drawers-300",
    label: "Base Drawers 300",
    kind: "base",
    width: 300,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  "base-drawers-200": {
    id: "base-drawers-200",
    label: "Base Drawers 200",
    kind: "base",
    width: 200,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  "base-door-600": {
    id: "base-door-600",
    label: "Base Door 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "door" },
  },
  "base-dishwasher-600": {
    id: "base-dishwasher-600",
    label: "Dishwasher 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "dropDoor" },
  },
  "base-hob-600": {
    id: "base-hob-600",
    label: "Base Hob 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 2, 2] },
    cutout: "hob",
  },
  "base-oven-600": {
    id: "base-oven-600",
    label: "Oven Housing 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "none" },
  },
  /** Oven under the hob — worktop cutout above, appliance inside. */
  "base-oven-hob-600": {
    id: "base-oven-hob-600",
    label: "Oven Housing + Hob 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "none" },
    cutout: "hob",
  },
  "base-microwave-600": {
    id: "base-microwave-600",
    label: "Microwave Housing 600",
    kind: "base",
    width: 600,
    depth: 560,
    height: 720,
    front: { type: "none" },
  },
  "wall-door-600": {
    id: "wall-door-600",
    label: "Wall Door 600",
    kind: "wall",
    width: 600,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  "wall-door-800": {
    id: "wall-door-800",
    label: "Wall Door 800",
    kind: "wall",
    width: 800,
    depth: 320,
    height: 720,
    front: { type: "doubleDoor" },
  },
  "wall-open-800": {
    id: "wall-open-800",
    label: "Wall Open 800",
    kind: "wall",
    width: 800,
    depth: 320,
    height: 720,
    front: { type: "open", shelves: 2 },
  },
  "wall-door-300": {
    id: "wall-door-300",
    label: "Wall Door 300",
    kind: "wall",
    width: 300,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /** Last mid-wall bay on west — reaches the north wall (fills the L-corner). */
  "wall-door-315": {
    id: "wall-door-315",
    label: "Wall Door 315",
    kind: "wall",
    width: 315,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  "wall-door-400": {
    id: "wall-door-400",
    label: "Wall Door 400",
    kind: "wall",
    width: 400,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  "wall-door-450": {
    id: "wall-door-450",
    label: "Wall Door 450",
    kind: "wall",
    width: 450,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  "wall-door-470": {
    id: "wall-door-470",
    label: "Wall Door 470",
    kind: "wall",
    width: 470,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  // Same depth as neighboring wall units (320) — only wider to the jog outer face
  "wall-door-585": {
    id: "wall-door-585",
    label: "Wall Door 585",
    kind: "wall",
    width: 585,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /**
   * Full-height open wood corner shelves (mid + top) at the east end of the
   * north-kitchen run — three L-planks, open front and side, no carcass.
   */
  "wall-open-corner-585": {
    id: "wall-open-corner-585",
    label: "Wall Open Corner 585",
    kind: "wall",
    width: 585,
    depth: 320,
    height: WALL_CABINET_HEIGHT + TOP_CABINET_HEIGHT,
    front: { type: "open", shelves: 3 },
    isCorner: true,
    cornerReturn: 640,
    cornerReturnSide: "end",
  },
  "wall-door-900": {
    id: "wall-door-900",
    label: "Wall Door 900",
    kind: "wall",
    width: 900,
    depth: 320,
    height: 720,
    front: { type: "doubleDoor" },
  },
  "wall-door-1200": {
    id: "wall-door-1200",
    label: "Wall Double 1200",
    kind: "wall",
    width: 1200,
    depth: 320,
    height: 720,
    front: { type: "doubleDoor" },
  },
  // Top / ceiling cabinets (under 2500 mm ceiling)
  "top-door-600": {
    id: "top-door-600",
    label: "Top Door 600",
    kind: "wall",
    width: 600,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-800": {
    id: "top-door-800",
    label: "Top Door 800",
    kind: "wall",
    width: 800,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "top-door-300": {
    id: "top-door-300",
    label: "Top Door 300",
    kind: "wall",
    width: 300,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-315": {
    id: "top-door-315",
    label: "Top Door 315",
    kind: "wall",
    width: 315,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-400": {
    id: "top-door-400",
    label: "Top Door 400",
    kind: "wall",
    width: 400,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-450": {
    id: "top-door-450",
    label: "Top Door 450",
    kind: "wall",
    width: 450,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-470": {
    id: "top-door-470",
    label: "Top Door 470",
    kind: "wall",
    width: 470,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-585": {
    id: "top-door-585",
    label: "Top Door 585",
    kind: "wall",
    width: 585,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-900": {
    id: "top-door-900",
    label: "Top Door 900",
    kind: "wall",
    width: 900,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "top-door-1200": {
    id: "top-door-1200",
    label: "Top Double 1200",
    kind: "wall",
    width: 1200,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  /** Ceiling strip same depth as tall columns (560) — split layouts. */
  "top-deep-600": {
    id: "top-deep-600",
    label: "Top Deep Door 600",
    kind: "wall",
    width: 600,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-deep-655": {
    id: "top-deep-655",
    label: "Top Deep Door 655",
    kind: "wall",
    width: 655,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-deep-955": {
    id: "top-deep-955",
    label: "Top Deep Double 955",
    kind: "wall",
    width: 955,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  /**
   * Blind corner carcass on the west deep-top run (3370→3930): fills the L void
   * behind the aligned door fronts without a door of its own.
   */
  "top-deep-corner-560": {
    id: "top-deep-corner-560",
    label: "Top Deep Corner Fill 560",
    kind: "wall",
    width: 560,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "none" },
  },
  "top-deep-900": {
    id: "top-deep-900",
    label: "Top Deep Double 900",
    kind: "wall",
    width: 900,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  /** Fills north run from west deep-top kiss (560) to the tall column (1500). */
  "top-deep-940": {
    id: "top-deep-940",
    label: "Top Deep Double 940",
    kind: "wall",
    width: 940,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "top-deep-1200": {
    id: "top-deep-1200",
    label: "Top Deep Double 1200",
    kind: "wall",
    width: 1200,
    depth: 560,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "tall-fridge-600": {
    id: "tall-fridge-600",
    label: "Built-in Fridge 600",
    kind: "tall",
    width: 600,
    depth: 560,
    // Stops under the ceiling top row; a deep top (560) sits above it
    height: FRIDGE_COLUMN_HEIGHT,
    // Freezer below (~2/5), fridge above (~3/5) — cabinet-matched doors
    front: { type: "stackedDoors", splits: [2, 3] },
  },
  "tall-oven-600": {
    id: "tall-oven-600",
    label: "Tall Oven Column 600",
    kind: "tall",
    width: 600,
    depth: 560,
    height: TALL_CARCASS_HEIGHT,
    // Panels + appliances rendered by TallOvenColumn
    front: { type: "none" },
  },
  /** Thin white spacer between a wall and a tall column (1.5 cm). */
  "filler-15": {
    id: "filler-15",
    label: "Filler 15",
    kind: "tall",
    width: 15,
    depth: 560,
    height: TALL_CARCASS_HEIGHT,
    front: { type: "none" },
  },
};
