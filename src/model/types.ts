import type { WindowTypeId } from "./windows";

/** Named wall segments of the apartment. */
export type WallId = string;

export type RoomBounds = {
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
};

export type NamedFootprint = {
  id: string;
  label: string;
  /** Headline plan dimensions, e.g. "4010 × 3575". */
  size: string;
  /** Floor-plan label centre [x, z] mm. */
  labelAt: [number, number];
  /** Lowered ceiling height (mm); default is the room height. */
  ceiling?: number;
  /** Floor polygon [x, z] mm, CCW from above. */
  footprint: Array<[number, number]>;
};

export type WallSegment = {
  id: WallId;
  /** Inner-face start [x, z] in mm (x east, z south from north). */
  origin: [number, number];
  along: [number, number];
  /** Into the room. */
  outward: [number, number];
  length: number;
  rotationY: number;
  /** Wall leaf thickness in mm (plan: exterior vs 115 partitions). */
  thickness: number;
};

export type RoomOpening =
  | {
      kind: "window";
      id: string;
      type: WindowTypeId;
      wall: WallId;
      x: number;
      width: number;
      height: number;
      sillHeight: number;
      /** Vertical mullion split along local +X (wall along), e.g. [3, 2]. */
      paneRatio?: [number, number];
    }
  | {
      kind: "door";
      id: string;
      wall: WallId;
      x: number;
      width: number;
      height: number;
      swing: "in-left" | "in-right" | "out-left" | "out-right";
      /** Full-glass balcony / loggia leaf. Default is the hall door. */
      glazed?: boolean;
      /** Interior leaf with a tall glass strip; the others are solid. */
      glassStrip?: boolean;
      /** Leads out of the apartment, so the person stops at it. */
      exterior?: boolean;
    };

export type RoomDef = {
  /**
   * Living/kitchen box from (0,0) — kitchen lighting, loggia, walkways.
   * Full apartment extents are in `bounds`.
   */
  width: number;
  depth: number;
  height: number;
  /** Axis-aligned inner extents of the whole apartment. */
  bounds: RoomBounds;
  /**
   * Fallback thickness when a wall has none (prefer `walls[].thickness`).
   * Interior partitions on this plan are 115 mm.
   */
  wallThickness: number;
  /**
   * Living/kitchen floor polygon [x, z] mm, CCW from above.
   * x = east from west wall; z = south from the living north wall.
   */
  footprint: Array<[number, number]>;
  /** All rooms (living + north wing) for floor, ceiling, and walking. */
  rooms: NamedFootprint[];
  walls: WallSegment[];
  openings: RoomOpening[];
};
