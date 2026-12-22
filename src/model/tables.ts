import type { Rect } from "./rects";

/** Round dining table with two chairs, mm. The designs below share its sizes. */
export const TABLE = {
  /**
   * By the glazing, between the desk and the sofa. The living room light is
   * about 330 mm off its middle, so a lamp over it needs a hook or a long arm.
   */
  at: [4300, 2300] as [number, number],
  diameter: 900,
  height: 750,
  chair: { width: 480, depth: 500, seat: 460, back: 770 },
  /** Middle of a chair from the middle of the table. */
  chairFrom: 490,
  /**
   * The line through both chairs, turned clockwise from north, degrees. They
   * sit east and west: north is the desk chair, south the way to the loggia.
   */
  turn: 90,
};

export type TableStyleId = "drum" | "tulip" | "legs" | "stone";

type TableStyle = {
  label: string;
  top: string;
  base: string;
  chairs: string;
};

/** Designs being compared. Once one is chosen, the others can go. */
export const TABLE_STYLES: Record<TableStyleId, TableStyle> = {
  drum: {
    label: "Oak drum",
    top: "Oak, like the desk",
    base: "Ribbed oak drum",
    chairs: "Rounded, sofa fabric",
  },
  tulip: {
    label: "White tulip",
    top: "White",
    base: "One white trumpet foot",
    chairs: "Oak, light seat",
  },
  legs: {
    label: "Oak legs",
    top: "Oak, like the desk",
    base: "Four slanted oak legs",
    chairs: "Oak, dark seat",
  },
  stone: {
    label: "Stone and black",
    top: "Concrete look, like the worktop",
    base: "Slim black column",
    chairs: "Rounded, charcoal fabric",
  },
};

export const TABLE_STYLE_IDS = Object.keys(TABLE_STYLES) as TableStyleId[];

const around = (x: number, z: number, halfX: number, halfZ: number): Rect => ({
  x: x - halfX,
  z: z - halfZ,
  w: halfX * 2,
  d: halfZ * 2,
});

/** The round top as three overlapping boxes, then the box around each chair. */
export const tableFootprint = (): Rect[] => {
  const r = TABLE.diameter / 2;
  const a = (TABLE.turn * Math.PI) / 180;
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const { width, depth } = TABLE.chair;
  return [
    around(0, 0, r * 0.71, r * 0.71),
    around(0, 0, r, r * 0.38),
    around(0, 0, r * 0.38, r),
    ...[1, -1].map((side) =>
      around(
        side * s * TABLE.chairFrom,
        -side * c * TABLE.chairFrom,
        (width * c + depth * s) / 2,
        (width * s + depth * c) / 2,
      ),
    ),
  ];
};
