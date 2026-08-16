import type {
  BacksplashId,
  CabinetKind,
  CountertopId,
  FinishId,
  HandleId,
  InteriorId,
  LightFittingId,
  OpenableSpec,
  StudioId,
  TempK,
  WindowTypeId,
} from "../catalog";

/** Registered kitchen arrangements — see `data/layouts`. */
export type LayoutId =
  | "double-column"
  | "single-column"
  | "split-columns"
  | "reverse-split-columns";

/** Named wall segments — room footprint may be non-rectangular. */
export type WallId =
  | "north"
  | "east"
  | "south"
  | "west"
  | "north-kitchen"
  | "jog";

export type Vec3 = [number, number, number];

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
    };

export type RoomDef = {
  /** Bounding box (for cameras / lighting grids). */
  width: number;
  depth: number;
  height: number;
  /**
   * Fallback thickness when a wall has none (prefer `walls[].thickness`).
   * Interior partitions on this plan are 115 mm.
   */
  wallThickness: number;
  /**
   * Floor polygon [x, z] mm, CCW when viewed from above.
   * x = east from west wall; z = south from north extent.
   */
  footprint: Array<[number, number]>;
  walls: WallSegment[];
  openings: RoomOpening[];
  sockets: Array<{
    id: string;
    catalog: string;
    wall: WallId;
    x: number;
    height?: number;
  }>;
  furniture: Array<{
    id: string;
    catalog: string;
    position: [number, number];
    rotationY?: number;
  }>;
};

export type ModulePlacement = {
  catalog: string;
  hinge?: "left" | "right";
  fitted?: {
    sink?: string;
    tap?: string;
    hob?: string;
    oven?: string;
    microwave?: string;
    hood?: string;
  };
  integrated?: boolean;
  /** Empty space before this module along the run, in mm (e.g. window gap). */
  gapBefore?: number;
  /** Optional per-module finish (e.g. wood open shelf accent). */
  finish?: FinishId;
};

export type RunDef = {
  id: string;
  wall: WallId;
  offset: number;
  countertop?: CountertopId;
  backsplash?: { height: number };
  base: ModulePlacement[];
  /** Mid wall cabinets above the worktop. */
  upper?: ModulePlacement[];
  /** Top cabinets under the ceiling (stack on `upper`). */
  top?: ModulePlacement[];
};

export type KitchenLayout = {
  runs: RunDef[];
};

export type CircuitDef = {
  id: string;
  label: string;
  fitting: LightFittingId;
  on: boolean;
  tempK: TempK;
  grid?: { rows: number; cols: number; inset: number };
  at?: Array<[number, number]>;
  drop?: number;
  /**
   * Place one strip under each mid-wall (upper) cabinet above the worktop.
   * Ignores open shelves / fillers.
   */
  underCabinet?: boolean;
};

export type LightingPlan = {
  circuits: CircuitDef[];
};

export type ResolvedModule = {
  id: string;
  runId: string;
  catalogId: string;
  kind: CabinetKind | "appliance";
  /** Layout row — used to open the cavity between stacked wall + top pairs. */
  row?: "base" | "upper" | "top";
  position: Vec3;
  rotationY: number;
  size: { width: number; depth: number; height: number };
  openable?: OpenableSpec & { hingeSide?: "left" | "right" };
  fitted?: ModulePlacement["fitted"];
  integrated?: boolean;
  isCorner?: boolean;
  cutout?: "sink" | "hob";
  /** Layout-baked finish override (wins over group / picker overrides). */
  finishId?: FinishId;
  /** Omit carcass top — stacked under a top-row wall cabinet. */
  carcassOpenTop?: boolean;
  /** Omit carcass bottom — stacked on an upper-row wall cabinet. */
  carcassOpenBottom?: boolean;
  /**
   * Extra carcass height (mm) when this upper unit owns the shared cavity
   * with the top cabinet above (top module renders front only).
   */
  stackExtraHeight?: number;
  /**
   * Inset door/drawer fronts from this end of the module for an L-corner
   * clearance post (`start` = −local X, `end` = +local X).
   */
  cornerDoorPost?: "start" | "end";
};

export type BoxSegment = {
  id: string;
  position: Vec3;
  size: { width: number; depth: number; height: number };
  rotationY: number;
};

export type ResolvedFitting = {
  id: string;
  circuitId: string;
  fitting: LightFittingId;
  /** Module footprint centre (mm); Y is underside for LED strips. */
  position: Vec3;
  drop?: number;
  /** LED strip run length (mm). */
  length?: number;
  /** Cabinet depth (mm) — strip sits near the front underside. */
  depth?: number;
  rotationY?: number;
};

export type WalkwayGap = {
  id: string;
  from: [number, number];
  to: [number, number];
  width: number;
  label: string;
};

export type DimensionChain = {
  id: string;
  kind: "run" | "height";
  segments: Array<{
    from: Vec3;
    to: Vec3;
    label: string;
    value: number;
  }>;
};

export type ResolvedScene = {
  modules: ResolvedModule[];
  countertops: BoxSegment[];
  plinths: BoxSegment[];
  backsplashes: BoxSegment[];
  fittings: ResolvedFitting[];
  walkways: WalkwayGap[];
  dimensions: DimensionChain[];
};

/** Finish buckets: `wall` = shallow mid uppers (320); `top` = deep ceiling cabinets. */
export type FinishGroupKind = "base" | "wall" | "tall" | "top";

export type GroupFinish = Record<FinishGroupKind, FinishId>;

export type SinkMount = "over" | "under";

/** Per-layout finishes / worktop — switching layouts keeps each look. */
export type LayoutAppearance = {
  groupFinish: GroupFinish;
  overrides: Record<string, FinishId>;
  cabinetInterior: InteriorId;
  drawerInterior: InteriorId;
  countertop: CountertopId;
  backsplash: BacksplashId;
  sinkMount: SinkMount;
  sinkId: string;
};

export type KitchenConfig = {
  /** Which arrangement from `data/layouts` is rendered. */
  layoutId: LayoutId;
  /** Saved appearance keyed by layout; active fields mirror the current one. */
  appearances: Partial<Record<LayoutId, LayoutAppearance>>;
  groupFinish: GroupFinish;
  overrides: Record<string, FinishId>;
  /** Carcass insides. */
  cabinetInterior: InteriorId;
  /** Shelves, drawer trays + back panels. */
  drawerInterior: InteriorId;
  countertop: CountertopId;
  backsplash: BacksplashId;
  sinkMount: SinkMount;
  sinkId: string;
  preferredStudio: StudioId;
  handle: HandleId;
  circuits: Record<string, { on: boolean; tempK: TempK }>;
  open: Record<string, boolean>;
  selectedId: string | null;
  show: {
    ceiling: boolean;
    wallUnits: boolean;
    dimensions: boolean;
    clearances: boolean;
    cardinals: boolean;
    human: boolean;
    furniture: boolean;
    contactShadows: boolean;
    bloom: boolean;
  };
  humanHeight: number;
  presentation: boolean;
  autoOrbit: boolean;
  forcedDimensions: boolean;
  menuTab: MenuTabId;
  menuCollapsed: boolean;
  sheetSnap: SheetSnap;
};

/** Destinations in the adaptive menu. */
export type MenuTabId =
  | "layout"
  | "materials"
  | "fixtures"
  | "view"
  | "guides";

export type SheetSnap = "collapsed" | "half" | "tall";

/** 3D scene vs dedicated 2D floor-plan renderer. */
export type DisplayMode = "scene" | "plan";

/** What the selection header is describing (dims / thickness). */
export type InspectTarget =
  | { kind: "module"; id: string }
  | { kind: "worktop"; id: string }
  | { kind: "shelf"; moduleId: string; index: number }
  | { kind: "drawer"; moduleId: string; drawerIndex: number };
