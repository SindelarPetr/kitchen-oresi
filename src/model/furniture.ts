import { FIXTURE_OUTLINES } from "./fixtures";
import { LOGGIA } from "./loggia";
import { ROOM } from "./room";
import { CABINET_TOP, FRONT_GAP, PANEL, TOP_ROW_BOTTOM, WORKTOP_DEPTH } from "./units";
import type { PlanRect, WalkwayGap } from "./kitchenGeometry";
import type { Rect } from "./rects";
import { TABLE, tableFootprint } from "./tables";

/*
 * Furniture of the flat and the loggia, mm. Each piece has its own
 * coordinates with its front towards +z; `at` and `rotationY` place them in
 * the room.
 */

/** Liftor Expert, white frame, 25 mm top in Egger H1145 Natural Bardolino Oak. */
export const DESK = {
  width: 1800,
  depth: 800,
  top: 25,
  /** Length of a foot on the floor. */
  foot: 670,
  lowest: 610,
  highest: 1260,
  /** Good for the taller of the two people; the desk remembers its own. */
  sitting: 740,
  standing: 1120,
};

/** Dell UltraSharp U4025QW. */
export const MONITOR = {
  width: 946.6,
  height: 419.1,
  screen: { width: 929.3, height: 392 },
  /** Frame under the picture. */
  chin: 15.8,
  /** Radius of the curve. */
  curve: 2500,
  stand: { width: 391.5, depth: 252.8 },
  /** Top edge above the desk; the stand goes from 472 to 622. */
  top: 530,
  /** Middle of the stand from the desk's back edge. */
  fromBack: 230,
  /**
   * From the desk's middle, towards the glazing: the chair then stays out of
   * the way in from the hall door.
   */
  aside: 350,
};

/** Herman Miller Embody. The seat goes from 432 to 559. */
export const CHAIR = { width: 749, depth: 737, seat: 470, base: 704 };

/** The two parts of the sofa, measured at home. */
const SOFA_ARM_PART = { width: 1600, depth: 850 };
const SOFA_CORNER_PART = { width: 1750, depth: 900 };

/** Both parts pushed together into an L. */
export const SOFA = {
  /** Long side: the part with the armrest and the end of the corner part. */
  length: SOFA_ARM_PART.width + SOFA_CORNER_PART.depth,
  depth: SOFA_ARM_PART.depth,
  /** Short side: the corner part, from its back to its open end. */
  returnLength: SOFA_CORNER_PART.width,
  returnDepth: SOFA_CORNER_PART.depth,
  back: 880,
  // Estimated from the photos
  seat: 440,
  arm: 250,
  armHeight: 620,
};

/** The bed is sold for mattresses 1400, 1600 and 1800 wide. This is the one being bought. */
const MATTRESS_WIDTH = 1600;

/** IKEA BJÖRKSNÄS, birch, with the maker's sizes. */
export const BED = {
  /** The frame is 200 mm wider than the mattress. */
  width: MATTRESS_WIDTH + 200,
  length: 2140,
  /** Top of the foot posts. */
  foot: 550,
  /** The boards around the mattress. */
  rail: { bottom: 245, top: 425 },
  // The top is estimated from the photo
  mattress: { width: MATTRESS_WIDTH, length: 2000, top: 540 },
  headboard: { height: 1090, depth: 60 },
};

/** Hung on the wall, narrow enough to leave the sockets beside them free. */
export const NIGHTSTAND = { width: 400, depth: 380, bottom: 250, height: 250, fromBed: 20 };

/** What is behind the doors of one wardrobe section, under its top shelf. */
export type WardrobeInside = "shelves" | "long" | "double" | "drawers";

/** Fills the bedroom's north wall; the joints line up with the kitchen's. */
export const WARDROBE = {
  width: 4010,
  /** With the doors. */
  depth: 600,
  /** Strip at each side wall, cut on site; it also lets the end doors open. */
  filler: 35,
  plinth: 80,
  /** Middle of the shelf that runs through every section above the rest. */
  topShelf: TOP_ROW_BOTTOM,
  /** The doors go from the plinth up to here in one piece. */
  top: CABINET_TOP,
  /** West to east. The room door stands open in front of the first one. */
  sections: ["shelves", "long", "double", "drawers"] as WardrobeInside[],
  /**
   * Short matt black pull around a door's opening edge. A thin sheet in the gap holds its
   * face off the door, so fingers fit behind it and the mirror keeps its width.
   */
  handle: { length: 320, width: 12, depth: 25, face: 5, sheet: 1.5, middle: 1080 },
  /**
   * Glued over the whole front of these doors, counted from the west from 0.
   * The last two face the free floor between the bed and the window.
   */
  mirror: { doors: [5, 6, 7], edge: 1, thickness: 4 },
};

/** One section has a pair of doors. */
export const WARDROBE_SECTION = (WARDROBE.width - WARDROBE.filler * 2) / WARDROBE.sections.length;

/** The glass on one door; `xs` are the middles of all of them, from the wardrobe's middle. */
export const WARDROBE_MIRROR = {
  xs: WARDROBE.mirror.doors.map(
    (door) => -WARDROBE.width / 2 + WARDROBE.filler + ((door + 0.5) * WARDROBE_SECTION) / 2,
  ),
  width: WARDROBE_SECTION / 2 - FRONT_GAP - WARDROBE.mirror.edge * 2,
  height: WARDROBE.top - WARDROBE.plinth - FRONT_GAP - WARDROBE.mirror.edge * 2,
};

export type WardrobeLeaf = "L" | "R";

export const wardrobeDoorId = (section: number, leaf: WardrobeLeaf) =>
  `wardrobe-${section}-${leaf}`;

const WARDROBE_DOORS = WARDROBE.sections.flatMap((_, i) =>
  (["L", "R"] as const).map((leaf) => wardrobeDoorId(i, leaf)),
);

/** What is behind one door of the hall cabinet, under its top shelf. */
export type HallCabinetColumn = {
  holds: string;
  /** Lower faces of the shelves above the floor. */
  shelves: number[];
  /** Drawers at the bottom. */
  drawers?: number;
  /** Pull-out trays, by the board they run on. */
  trays?: number[];
};

const HALL_DRAWER = 200;

/** Fills the niche across from the bathroom, with the bedroom wardrobe's fronts and handles. */
export const HALL_CABINET = {
  width: 1920,
  /**
   * With the doors. The niche is 600 deep, but the hall light's switch is on its
   * side wall near the front, and a deeper cabinet would cover it.
   */
  depth: 480,
  /** Strip at each side wall, cut on site; it also keeps the last door off the switch. */
  filler: WARDROBE.filler,
  plinth: WARDROBE.plinth,
  topShelf: WARDROBE.topShelf,
  top: WARDROBE.top,
  drawer: HALL_DRAWER,
  /** Height of a tray's rim. */
  tray: 90,
  /** One door each, from the bedroom's side to the living room's. */
  columns: [
    { holds: "Vacuum, mop, ironing board", shelves: [] },
    { holds: "Towels, toilet paper, cleaning products", shelves: [500, 850, 1200, 1530, 1860] },
    {
      holds: "Bedding, 3 drawers",
      shelves: [WARDROBE.plinth + PANEL + 3 * HALL_DRAWER, 1050, 1400, 1750],
      drawers: 3,
    },
    {
      holds: "Food and drinks, 3 pull-out trays",
      shelves: [450, 800, 1100, 1400, 1700],
      trays: [WARDROBE.plinth, 450, 800],
    },
  ] as HallCabinetColumn[],
};

/** Width of one door with its gap. */
export const HALL_CABINET_DOOR =
  (HALL_CABINET.width - HALL_CABINET.filler * 2) / HALL_CABINET.columns.length;

export const hallCabinetDoorId = (column: number) => `hall-cabinet-${column}`;

/**
 * Loggia: a hanging egg chair for two on its own stand, looking down the
 * length of it. Compact two-seaters are sold at about this size.
 */
export const LOGGIA_EGG = {
  width: 1240,
  /** Top of the stand. */
  height: 1950,
  /** Across the ring it stands on. */
  base: 1160,
  /** The basket; `back` is from the back of the stand. */
  basket: { depth: 700, height: 1180, bottom: 290, back: 180 },
  seat: 460,
};

/** Round, on one foot, so legs fit under it from every side. */
export const LOGGIA_TABLE = { diameter: 650, height: 640, top: 22 };

export const LOGGIA_CHAIR = {
  width: 620,
  depth: 680,
  seat: 430,
  back: 800,
  arm: 600,
  /** Turned from the egg chair a little towards the view, radians. */
  turn: 0.15,
  /** Floor it takes turned like that. */
  takes: { w: 720, d: 770 },
};

/** Nearer to the parapet than to the glass: over the ledge the basket has room to sway. */
const LOGGIA_EGG_AT: [number, number] = [LOGGIA.x0 + 100 + LOGGIA_EGG.width / 2, LOGGIA.z0 + 20];
/** Front of the basket. The ring on the floor goes further. */
export const LOGGIA_EGG_FRONT = LOGGIA_EGG_AT[1] + LOGGIA_EGG.basket.back + LOGGIA_EGG.basket.depth;
/** Table and armchair stand in one row along the glazing; the way to the egg chair is beside them. */
const LOGGIA_ROW_X = LOGGIA.x0 + 20 + LOGGIA_CHAIR.takes.w / 2;
/** Free floor between the table and whoever sits at it. */
const LEG_ROOM = { egg: 300, chair: 200 };

const LOGGIA_TABLE_Z = LOGGIA_EGG_FRONT + LEG_ROOM.egg + LOGGIA_TABLE.diameter / 2;
const LOGGIA_CHAIR_Z =
  LOGGIA_TABLE_Z + LOGGIA_TABLE.diameter / 2 + LEG_ROOM.chair + LOGGIA_CHAIR.takes.d / 2;

export type FurnitureId =
  | "desk"
  | "monitor"
  | "chair"
  | "sofa"
  | "table"
  | "bed"
  | "nightstands"
  | "wardrobe"
  | "hall-cabinet"
  | "loggia-egg"
  | "loggia-table"
  | "loggia-chair";

export type Furniture = {
  id: FurnitureId;
  room: "living" | "bedroom" | "hall" | "loggia";
  label: string;
  /** World [x, z] of the piece's origin. */
  at: [number, number];
  rotationY: number;
  /** Floor it takes, in its own coordinates. */
  footprint: Rect[];
  rows: Array<[label: string, value: string]>;
  note?: string;
};

/**
 * Origin: middle of the back edge. It stands on the north wall over the row of
 * sockets and data outlets, with daylight from the side.
 */
const desk: Furniture = {
  id: "desk",
  room: "living",
  label: "Liftor Expert desk",
  at: [4500, 20],
  rotationY: 0,
  footprint: [{ x: -DESK.width / 2, z: 0, w: DESK.width, d: DESK.depth }],
  rows: [
    ["Top", `${DESK.width} × ${DESK.depth} × ${DESK.top} mm`],
    ["Decor", "Natural Bardolino Oak (H1145)"],
    ["Frame", "White"],
    ["Height", `${DESK.lowest}–${DESK.highest} mm`],
  ],
};

/**
 * Origin: middle of the headboard's back. The two bedroom sockets on the south
 * wall and the ceiling light are all laid out around this line.
 */
const bed: Furniture = {
  id: "bed",
  room: "bedroom",
  label: "IKEA BJÖRKSNÄS bed",
  at: [5495, -250],
  rotationY: Math.PI,
  footprint: [{ x: -BED.width / 2, z: 0, w: BED.width, d: BED.length }],
  rows: [
    ["Mattress", `${BED.mattress.width} × ${BED.mattress.length} mm`],
    ["Frame", `${BED.width} × ${BED.length} mm`],
    ["Headboard", `${BED.headboard.height} mm high`],
    ["Foot posts", `${BED.foot} mm high`],
    ["Free height under it", `${BED.rail.bottom} mm`],
  ],
};

/** From the bed's middle to the inner side of a nightstand. */
const NIGHTSTAND_FROM = BED.width / 2 + NIGHTSTAND.fromBed;

export const FURNITURE: Furniture[] = [
  desk,
  bed,
  {
    // A pair, placed from the bed's origin
    id: "nightstands",
    room: "bedroom",
    label: "Nightstands",
    at: bed.at,
    rotationY: bed.rotationY,
    footprint: [-NIGHTSTAND_FROM - NIGHTSTAND.width, NIGHTSTAND_FROM].map((x) => ({
      x,
      z: 0,
      w: NIGHTSTAND.width,
      d: NIGHTSTAND.depth,
    })),
    rows: [
      ["Each", `${NIGHTSTAND.width} × ${NIGHTSTAND.depth} × ${NIGHTSTAND.height} mm`],
      ["Top above the floor", `${NIGHTSTAND.bottom + NIGHTSTAND.height} mm`],
    ],
    note: "Hung on the wall. Wider than 400 mm they would cover the sockets beside the bed.",
  },
  {
    // Origin: middle of its back
    id: "wardrobe",
    room: "bedroom",
    label: "Built-in wardrobe",
    at: [5195, -3825],
    rotationY: 0,
    footprint: [{ x: -WARDROBE.width / 2, z: 0, w: WARDROBE.width, d: WARDROBE.depth }],
    rows: [
      ["Width, wall to wall", `${WARDROBE.width} mm`],
      ["Depth with doors", `${WARDROBE.depth} mm`],
      ["Height", `to the ceiling, ${ROOM.height} mm`],
      ["Sections", `${WARDROBE.sections.length} × ${WARDROBE_SECTION} mm`],
      ["Doors", `8 × about ${Math.round(WARDROBE_SECTION / 2)} × ${WARDROBE.top - WARDROBE.plinth} mm`],
      ["Mirrors", `${WARDROBE_MIRROR.xs.length} × ${Math.round(WARDROBE_MIRROR.width)} × ${WARDROBE_MIRROR.height} mm`],
      ["Black handles", `${WARDROBE.handle.length} × ${WARDROBE.handle.width} mm, ${WARDROBE.handle.depth} mm deep`],
    ],
    note: "A proposal. The open room door stands in front of the first section, so close it to reach the shelves there. Measure the wall at several heights before ordering.",
  },
  {
    // Origin: middle of its back, on the niche's east wall
    id: "hall-cabinet",
    room: "hall",
    label: "Hall cabinet",
    at: [3675, -1075],
    rotationY: -Math.PI / 2,
    footprint: [{ x: -HALL_CABINET.width / 2, z: 0, w: HALL_CABINET.width, d: HALL_CABINET.depth }],
    rows: [
      ["Width, wall to wall", `${HALL_CABINET.width} mm`],
      ["Depth with doors", `${HALL_CABINET.depth} mm`],
      ["Height", `to the ceiling, ${ROOM.height} mm`],
      ["Doors", `4 × about ${Math.round(HALL_CABINET_DOOR)} × ${HALL_CABINET.top - HALL_CABINET.plinth} mm`],
      ...HALL_CABINET.columns.map(({ holds }, i): [string, string] => [`Door ${i + 1}`, holds]),
      ["At the top", "Spare duvets, rarely used things"],
    ],
    note: "A proposal. Door 1 is the one on the bedroom's side. Sizes and the light switch beside it come from the plans, not from the finished flat. Before ordering, measure from the niche's back wall to the switch frame: the cabinet has to end before it.",
  },
  {
    id: "monitor",
    room: "living",
    label: "Dell UltraSharp U4025QW",
    at: [desk.at[0] + MONITOR.aside, desk.at[1] + MONITOR.fromBack],
    rotationY: desk.rotationY,
    footprint: [],
    rows: [
      ["Screen", "39.7″, curved 2500R"],
      ["Size without stand", "947 × 419 mm"],
      ["Height with stand", "472–622 mm"],
      ["Stand", "392 × 253 mm"],
    ],
  },
  {
    // Origin: the middle of its base
    id: "chair",
    room: "living",
    label: "Herman Miller Embody",
    at: [desk.at[0] + MONITOR.aside, desk.at[1] + DESK.depth + 250],
    rotationY: Math.PI + 0.35,
    footprint: [{ x: -CHAIR.width / 2, z: -CHAIR.depth / 2, w: CHAIR.width, d: CHAIR.depth }],
    rows: [
      ["Width × depth", `${CHAIR.width} × ${CHAIR.depth} mm`],
      ["Height", "1067–1143 mm"],
      ["Seat height", "432–559 mm"],
      ["Base", `${CHAIR.base} mm across`],
    ],
  },
  {
    // Origin: the back corner at the armrest. The sofa stands along the south
    // wall, clear of the radiator behind it and of the open loggia door, and
    // its short side divides the kitchen from the room.
    id: "sofa",
    room: "living",
    label: "Corner sofa",
    at: [4250, 4230],
    rotationY: Math.PI,
    footprint: [
      { x: 0, z: 0, w: SOFA.length, d: SOFA.depth },
      {
        x: SOFA.length - SOFA.returnDepth,
        z: SOFA.depth,
        w: SOFA.returnDepth,
        d: SOFA.returnLength - SOFA.depth,
      },
    ],
    rows: [
      ["Armrest part", `${SOFA_ARM_PART.width} × ${SOFA_ARM_PART.depth} mm`],
      ["Corner part", `${SOFA_CORNER_PART.width} × ${SOFA_CORNER_PART.depth} mm`],
      ["Together", `${SOFA.length} × ${SOFA.returnLength} mm`],
      ["Height", `${SOFA.back} mm`],
    ],
  },
  {
    // Origin: middle of the table. Its design is in `tables.ts`
    id: "table",
    room: "living",
    label: "Dining table",
    at: TABLE.at,
    rotationY: 0,
    footprint: tableFootprint(),
    rows: [
      ["Across", `${TABLE.diameter} mm`],
      ["Height", `${TABLE.height} mm`],
      ["Seats", "2, up to 4 for visitors"],
    ],
    note: "A size that fits here, not a chosen product.",
  },
  {
    // Origin: middle of the stand's back, at the north wall
    id: "loggia-egg",
    room: "loggia",
    label: "Egg chair for two",
    at: LOGGIA_EGG_AT,
    rotationY: 0,
    footprint: [{ x: -LOGGIA_EGG.width / 2, z: 0, w: LOGGIA_EGG.width, d: LOGGIA_EGG.base }],
    rows: [
      ["Basket", `${LOGGIA_EGG.width} × ${LOGGIA_EGG.basket.depth} × ${LOGGIA_EGG.basket.height} mm`],
      ["Stand", `${LOGGIA_EGG.base} mm across, ${LOGGIA_EGG.height} mm high`],
      ["Seat height", `${LOGGIA_EGG.seat} mm`],
    ],
    note: "A proposal, not a chosen product. Many two-seaters are wider than this and would not fit; measure the loggia first. Look for one rated for two adults, with a strap that stops the swinging, and secure it against the wind.",
  },
  {
    // Origin: its middle
    id: "loggia-table",
    room: "loggia",
    label: "Loggia table",
    at: [LOGGIA_ROW_X, LOGGIA_TABLE_Z],
    rotationY: 0,
    footprint: [
      {
        x: -LOGGIA_TABLE.diameter / 2,
        z: -LOGGIA_TABLE.diameter / 2,
        w: LOGGIA_TABLE.diameter,
        d: LOGGIA_TABLE.diameter,
      },
    ],
    rows: [
      ["Across", `${LOGGIA_TABLE.diameter} mm`],
      ["Height", `${LOGGIA_TABLE.height} mm`],
      ["From the egg chair", `${LEG_ROOM.egg} mm`],
      ["From the armchair", `${LEG_ROOM.chair} mm`],
    ],
    note: "A proposal, not a chosen product. Pick one with a heavy foot because of the wind.",
  },
  {
    // Origin: its middle. The sitter looks at the egg chair, and past it at the view
    id: "loggia-chair",
    room: "loggia",
    label: "Loggia armchair",
    at: [LOGGIA_ROW_X, LOGGIA_CHAIR_Z],
    rotationY: Math.PI - LOGGIA_CHAIR.turn,
    footprint: [
      {
        x: -LOGGIA_CHAIR.takes.w / 2,
        z: -LOGGIA_CHAIR.takes.d / 2,
        w: LOGGIA_CHAIR.takes.w,
        d: LOGGIA_CHAIR.takes.d,
      },
    ],
    rows: [
      ["Width × depth", `${LOGGIA_CHAIR.width} × ${LOGGIA_CHAIR.depth} mm`],
      ["Seat height", `${LOGGIA_CHAIR.seat} mm`],
      ["Height", `${LOGGIA_CHAIR.back} mm`],
    ],
    note: "A proposal, not a chosen product.",
  },
];

/** Doors that open together from the piece's card. */
export const FURNITURE_DOORS: Partial<Record<FurnitureId, string[]>> = {
  wardrobe: WARDROBE_DOORS,
  "hall-cabinet": HALL_CABINET.columns.map((_, i) => hallCabinetDoorId(i)),
};

export const furnitureById = (id: string | null) => FURNITURE.find((f) => f.id === id);

/** World [x, z] of a point on the piece, squared to the nearest quarter turn. */
const toWorld = ({ at, rotationY }: Furniture, x: number, z: number): [number, number] => {
  const turn = Math.round(rotationY / (Math.PI / 2)) * (Math.PI / 2);
  const [c, s] = [Math.round(Math.cos(turn)), Math.round(Math.sin(turn))];
  return [at[0] + x * c + z * s, at[1] - x * s + z * c];
};

export const furnitureRects = (piece: Furniture): PlanRect[] =>
  piece.footprint.map((r, i) => {
    const [ax, az] = toWorld(piece, r.x, r.z);
    const [bx, bz] = toWorld(piece, r.x + r.w, r.z + r.d);
    return {
      id: `${piece.id}-${i}`,
      minX: Math.min(ax, bx),
      maxX: Math.max(ax, bx),
      minZ: Math.min(az, bz),
      maxZ: Math.max(az, bz),
    };
  });

/** Floor taken by the furniture, for walking. */
export const FURNITURE_OUTLINES = FURNITURE.flatMap(furnitureRects);

const gap = (id: string, from: [number, number], to: [number, number]): WalkwayGap => ({
  id,
  from,
  to,
  width: Math.hypot(to[0] - from[0], to[1] - from[1]),
});

const rectsOf = (id: FurnitureId) => furnitureRects(FURNITURE.find((f) => f.id === id)!);
const [sofaLong, sofaReturn] = rectsOf("sofa");
const [deskTop] = rectsOf("desk");
const tableParts = rectsOf("table");
const tableWest = Math.min(...tableParts.map((r) => r.minX));
const loggiaDoor = ROOM.openings.find((o) => o.id === "east-door-loggia")!;
/** From the round top's edge to a point. */
const fromTable = (x: number, z: number): [number, number] => {
  const [dx, dz] = [x - TABLE.at[0], z - TABLE.at[1]];
  const far = (TABLE.diameter / 2) / Math.hypot(dx, dz);
  return [TABLE.at[0] + dx * far, TABLE.at[1] + dz * far];
};
const [bedFrame] = rectsOf("bed");
const [wardrobe] = rectsOf("wardrobe");
const [hallCabinet] = rectsOf("hall-cabinet");
/** Hall side of the wall with the bathroom door. */
const BATH_WALL = 1970;
const [loggiaChair] = rectsOf("loggia-chair");
const bedroomRadiator = FIXTURE_OUTLINES.find((o) => o.id === "bedroom-radiator")!;
/** East face of the wall between the hall and the bed. */
const BED_WEST_WALL = 3790;

/** What is left to walk through once the furniture stands there. */
export const FURNISHED_WALKWAYS: WalkwayGap[] = [
  gap("sink-sofa", [WORKTOP_DEPTH, 3000], [sofaReturn.minX, 3000]),
  gap("hob-sofa", [1800, 520 + WORKTOP_DEPTH], [1800, sofaReturn.minZ]),
  gap("sofa-table", [sofaReturn.maxX, TABLE.at[1]], [tableWest, TABLE.at[1]]),
  gap("desk-table", [TABLE.at[0], deskTop.maxZ], fromTable(TABLE.at[0], deskTop.maxZ)),
  // The way to the loggia: along the sofa's front, then round its end
  gap("table-sofa", fromTable(sofaLong.maxX, sofaLong.minZ), [sofaLong.maxX, sofaLong.minZ]),
  // The glass door opens inwards and stands square to its wall
  gap(
    "sofa-loggia",
    [sofaLong.maxX, loggiaDoor.x],
    [ROOM.width - loggiaDoor.width, loggiaDoor.x],
  ),
  gap("loggia-chair-parapet", [loggiaChair.maxX, LOGGIA_CHAIR_Z], [LOGGIA.x1 - LOGGIA.parapet, LOGGIA_CHAIR_Z]),
  gap("bed-west", [BED_WEST_WALL, -1500], [bedFrame.minX, -1500]),
  gap("bed-radiator", [bedFrame.maxX, -1500], [bedroomRadiator.minX, -1500]),
  gap("bed-wardrobe", [4900, bedFrame.minZ], [4900, wardrobe.maxZ + WARDROBE.handle.depth]),
  gap("bath-hall-cabinet", [BATH_WALL, -700], [hallCabinet.minX - WARDROBE.handle.depth, -700]),
];
