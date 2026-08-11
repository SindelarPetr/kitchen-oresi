import { TALL_CARCASS_HEIGHT, TOP_CABINET_HEIGHT } from "../units";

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
  | { type: "drawers"; splits: number[]; contents?: "trash" }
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
};

export const CABINETS: Record<string, CabinetDef> = {
  "base-corner-900": {
    id: "base-corner-900",
    label: "Base Corner Drawers 900",
    kind: "base",
    width: 900,
    depth: 560,
    height: 720,
    // Drawer banks on the north face and on the longer west L-return
    front: { type: "drawers", splits: [1, 2, 2] },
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
    front: { type: "drawers", splits: [1, 2, 2] },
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
    front: { type: "drawers", splits: [1, 2, 2] },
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
  "tall-fridge-600": {
    id: "tall-fridge-600",
    label: "Built-in Fridge 600",
    kind: "tall",
    width: 600,
    depth: 560,
    // On the plinth up to the 2500 mm ceiling
    height: TALL_CARCASS_HEIGHT,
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
