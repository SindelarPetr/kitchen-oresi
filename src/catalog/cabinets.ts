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
  /** North face 150 mm wider so the hob sits 150 mm closer to the jog. */
  "base-corner-1050": {
    id: "base-corner-1050",
    label: "Base Corner Drawers 1050",
    kind: "base",
    width: 1050,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
    isCorner: true,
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
  "base-sink-900": {
    id: "base-sink-900",
    label: "Base Sink 900",
    kind: "base",
    width: 900,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1], contents: "trash" },
    cutout: "sink",
  },
  "base-sink-1000": {
    id: "base-sink-1000",
    label: "Base Sink 1000",
    kind: "base",
    width: 1000,
    depth: 560,
    height: 720,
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
  // North L first bay (BASE_L_OFFSET clear) — also used historically at the jog.
  "base-drawers-470": {
    id: "base-drawers-470",
    label: "Base Drawers 470",
    kind: "base",
    width: 470,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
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
  /** Narrow bay — kept so a stale layout never resolves to an empty 600 hole. */
  "base-drawers-150": {
    id: "base-drawers-150",
    label: "Base Drawers 150",
    kind: "base",
    width: 150,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  /** North run, door end after shifting the hob 150 mm toward the jog. */
  "base-drawers-435": {
    id: "base-drawers-435",
    label: "Base Drawers 435",
    kind: "base",
    width: 435,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [2, 1] },
  },
  /**
   * West run return at the L — was the corner-unit return leg (915), minus
   * 50 mm for the corner door post.
   */
  "base-drawers-865": {
    id: "base-drawers-865",
    label: "Base Drawers 865",
    kind: "base",
    width: 865,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  /**
   * North run past the west-cabinet depth — was the corner north face beyond
   * the 560 mm corner square (1050 − 560), then −50 mm for the corner post.
   */
  "base-drawers-490": {
    id: "base-drawers-490",
    label: "Base Drawers 490",
    kind: "base",
    width: 490,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  /** West base end bay — stops WALL_L_OFFSET short of the north wall (aligns with wall L). */
  "base-drawers-515": {
    id: "base-drawers-515",
    label: "Base Drawers 515",
    kind: "base",
    width: 515,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  /** West base end bay — BASE_L_OFFSET clear. */
  "base-drawers-335": {
    id: "base-drawers-335",
    label: "Base Drawers 335",
    kind: "base",
    width: 335,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
  },
  /** North base at the L — starts after WALL_L_OFFSET (aligns with wall L). */
  "base-drawers-650": {
    id: "base-drawers-650",
    label: "Base Drawers 650",
    kind: "base",
    width: 650,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1] },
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
  /** 10 mm narrower so a 610 dishwasher still totals 3015 on the west run. */
  "base-drawers-390": {
    id: "base-drawers-390",
    label: "Base Drawers 390",
    kind: "base",
    width: 390,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1], insert: "cutlery" },
  },
  /** Leaves room for the 1000 mm sink + 610 dishwasher on single-column. */
  "base-drawers-190": {
    id: "base-drawers-190",
    label: "Base Drawers 190",
    kind: "base",
    width: 190,
    depth: 560,
    height: 720,
    front: { type: "drawers", splits: [1, 1], insert: "cutlery" },
  },
  /** With a 900 mm sink + 610 dishwasher on single-column. */
  "base-drawers-290": {
    id: "base-drawers-290",
    label: "Base Drawers 290",
    kind: "base",
    width: 290,
    depth: 560,
    height: 720,
    // Bottom matches the drawer under the adjacent 380 mm microwave
    // (720 − 380 − 18 rail). Top takes the leftover.
    front: { type: "drawers", splits: [322, 398], insert: "cutlery" },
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
  "base-dishwasher-610": {
    id: "base-dishwasher-610",
    label: "Dishwasher 610",
    kind: "base",
    width: 610,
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
  /**
   * Mid-wall microwave housing — deeper than normal wall units (560) so a
   * built-in MW fits; sits in the upper row at eye level.
   */
  "wall-microwave-600": {
    id: "wall-microwave-600",
    label: "Wall Microwave 600",
    kind: "wall",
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
  /** West upper near L-corner — 50 mm cleared for the corner door post. */
  "wall-door-550": {
    id: "wall-door-550",
    label: "Wall Door 550",
    kind: "wall",
    width: 550,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /** West mid-wall equal leaf (single) — pairs with wall-door-970 doubles. */
  "wall-door-486": {
    id: "wall-door-486",
    label: "Wall Door 486",
    kind: "wall",
    width: 486,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /** West mid-wall end bay — stops WALL_L_OFFSET short of the north wall. */
  "wall-door-515": {
    id: "wall-door-515",
    label: "Wall Door 515",
    kind: "wall",
    width: 515,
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
  /** West mid-wall end bay — stops 50 mm short of the north wall for the L pad. */
  "wall-door-265": {
    id: "wall-door-265",
    label: "Wall Door 265",
    kind: "wall",
    width: 265,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /** West mid-wall end bay — was 600+265; one door leaves 50 mm for the L pad. */
  "wall-door-865": {
    id: "wall-door-865",
    label: "Wall Door 865",
    kind: "wall",
    width: 865,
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
  "wall-door-435": {
    id: "wall-door-435",
    label: "Wall Door 435",
    kind: "wall",
    width: 435,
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
  /** West mid-wall equal leaf (double = 2×486). */
  "wall-door-972": {
    id: "wall-door-972",
    label: "Wall Double 972",
    kind: "wall",
    width: 972,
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
  /** North mid-upper after shifting the hob 150 mm toward the jog. */
  "wall-door-1350": {
    id: "wall-door-1350",
    label: "Wall Double 1350",
    kind: "wall",
    width: 1350,
    depth: 320,
    height: 720,
    front: { type: "doubleDoor" },
  },
  /** North mid-upper — 50 mm cleared at the west end for the corner door post. */
  "wall-door-1300": {
    id: "wall-door-1300",
    label: "Wall Double 1300",
    kind: "wall",
    width: 1300,
    depth: 320,
    height: 720,
    front: { type: "doubleDoor" },
  },
  /** North mid-upper left of the hob bay (was half of wall-door-1300). */
  "wall-door-700": {
    id: "wall-door-700",
    label: "Wall Door 700",
    kind: "wall",
    width: 700,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /** North mid-upper at the L — 50 mm taken for the white corner slab. */
  "wall-door-650": {
    id: "wall-door-650",
    label: "Wall Door 650",
    kind: "wall",
    width: 650,
    depth: 320,
    height: 720,
    front: { type: "door" },
  },
  /** Merged west mid-upper (was 800 + 1200) on the single-column layout. */
  "wall-door-2000": {
    id: "wall-door-2000",
    label: "Wall Double 2000",
    kind: "wall",
    width: 2000,
    depth: 320,
    height: 720,
    front: { type: "doubleDoor" },
  },
  /** Equal west mid-uppers on single-column (was 2000 + 600+400). */
  "wall-door-1500": {
    id: "wall-door-1500",
    label: "Wall Double 1500",
    kind: "wall",
    width: 1500,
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
  /** West ceiling end bay — was 600+265; one door leaves 50 mm for the L pad. */
  "top-door-865": {
    id: "top-door-865",
    label: "Top Door 865",
    kind: "wall",
    width: 865,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-550": {
    id: "top-door-550",
    label: "Top Door 550",
    kind: "wall",
    width: 550,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  /** West ceiling equal leaf (single) — pairs with top-door-972 doubles. */
  "top-door-486": {
    id: "top-door-486",
    label: "Top Door 486",
    kind: "wall",
    width: 486,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  /** West ceiling end bay — stops WALL_L_OFFSET short of the north wall. */
  "top-door-515": {
    id: "top-door-515",
    label: "Top Door 515",
    kind: "wall",
    width: 515,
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
  "top-door-2000": {
    id: "top-door-2000",
    label: "Top Double 2000",
    kind: "wall",
    width: 2000,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "top-door-1500": {
    id: "top-door-1500",
    label: "Top Double 1500",
    kind: "wall",
    width: 1500,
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
  /** West ceiling-row end bay — stops 50 mm short of the north wall for the L post. */
  "top-door-265": {
    id: "top-door-265",
    label: "Top Door 265",
    kind: "wall",
    width: 265,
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
  "top-door-435": {
    id: "top-door-435",
    label: "Top Door 435",
    kind: "wall",
    width: 435,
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
  /** West ceiling equal leaf (double = 2×486). */
  "top-door-972": {
    id: "top-door-972",
    label: "Top Double 972",
    kind: "wall",
    width: 972,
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
  "top-door-1350": {
    id: "top-door-1350",
    label: "Top Double 1350",
    kind: "wall",
    width: 1350,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "top-door-1300": {
    id: "top-door-1300",
    label: "Top Double 1300",
    kind: "wall",
    width: 1300,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "doubleDoor" },
  },
  "top-door-700": {
    id: "top-door-700",
    label: "Top Door 700",
    kind: "wall",
    width: 700,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
  },
  "top-door-650": {
    id: "top-door-650",
    label: "Top Door 650",
    kind: "wall",
    width: 650,
    depth: 320,
    height: TOP_CABINET_HEIGHT,
    front: { type: "door" },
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
