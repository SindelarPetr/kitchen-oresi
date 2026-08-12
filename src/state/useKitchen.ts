import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  BACKSPLASHES,
  COUNTERTOPS,
  DEFAULT_CABINET_INTERIOR,
  DEFAULT_DRAWER_INTERIOR,
  FINISHES,
  INTERIORS,
  type BacksplashId,
  type CountertopId,
  type FinishId,
  type HandleId,
  type InteriorId,
  type TempK,
} from "../catalog";
import { LIGHTING } from "../data/lighting";
import { DEFAULT_LAYOUT_ID, asLayoutId } from "../data/layouts";
import type {
  FinishGroupKind,
  KitchenConfig,
  LayoutAppearance,
  LayoutId,
  SinkMount,
} from "../layout/types";

/** Preferred starting look: Logiq doors, silver Chromix worktop / splash. */
const DEFAULT_FINISH: FinishId = "dolti-logiq";
/** Mid (shallow) uppers on split-column layouts. */
const SPLIT_WALL_FINISH: FinishId = "dc-silk-touch-light-grey";
const DEFAULT_COUNTERTOP: CountertopId = "cl-chromix-stribrny";
const DEFAULT_BACKSPLASH: BacksplashId = "cl-chromix-stribrny";

const SPLIT_LAYOUTS: LayoutId[] = [
  "split-columns",
  "reverse-split-columns",
];

const asFinish = (id: unknown): FinishId =>
  typeof id === "string" && id in FINISHES ? (id as FinishId) : DEFAULT_FINISH;

const asCountertop = (id: unknown): CountertopId =>
  typeof id === "string" && id in COUNTERTOPS
    ? (id as CountertopId)
    : DEFAULT_COUNTERTOP;

const asBacksplash = (id: unknown): BacksplashId =>
  typeof id === "string" && id in BACKSPLASHES
    ? (id as BacksplashId)
    : DEFAULT_BACKSPLASH;

const asInterior = (id: unknown, fallback: InteriorId): InteriorId =>
  typeof id === "string" && id in INTERIORS ? (id as InteriorId) : fallback;

const defaultCircuits = (): KitchenConfig["circuits"] => {
  const circuits: KitchenConfig["circuits"] = {};
  for (const c of LIGHTING.circuits) {
    circuits[c.id] = { on: c.on, tempK: c.tempK };
  }
  return circuits;
};

const defaultAppearanceFor = (layoutId?: LayoutId): LayoutAppearance => {
  const wall = layoutId && SPLIT_LAYOUTS.includes(layoutId)
    ? SPLIT_WALL_FINISH
    : DEFAULT_FINISH;
  return {
    groupFinish: {
      base: DEFAULT_FINISH,
      wall,
      tall: DEFAULT_FINISH,
      top: DEFAULT_FINISH,
    },
    overrides: {},
    cabinetInterior: DEFAULT_CABINET_INTERIOR,
    drawerInterior: DEFAULT_DRAWER_INTERIOR,
    countertop: DEFAULT_COUNTERTOP,
    backsplash: DEFAULT_BACKSPLASH,
    sinkMount: "under",
  };
};

const defaultAppearance = (): LayoutAppearance =>
  defaultAppearanceFor(DEFAULT_LAYOUT_ID);

const appearanceFromState = (s: {
  groupFinish: LayoutAppearance["groupFinish"];
  overrides: LayoutAppearance["overrides"];
  cabinetInterior: InteriorId;
  drawerInterior: InteriorId;
  countertop: CountertopId;
  backsplash: BacksplashId;
  sinkMount: SinkMount;
}): LayoutAppearance => ({
  groupFinish: { ...s.groupFinish },
  overrides: { ...s.overrides },
  cabinetInterior: s.cabinetInterior,
  drawerInterior: s.drawerInterior,
  countertop: s.countertop,
  backsplash: s.backsplash,
  sinkMount: s.sinkMount,
});

const normalizeAppearance = (
  raw: Partial<LayoutAppearance> | undefined,
  layoutId?: LayoutId,
): LayoutAppearance => {
  const d = defaultAppearanceFor(layoutId);
  const groupFinish = {
    base: asFinish(raw?.groupFinish?.base ?? d.groupFinish.base),
    wall: asFinish(raw?.groupFinish?.wall ?? d.groupFinish.wall),
    tall: asFinish(raw?.groupFinish?.tall ?? d.groupFinish.tall),
    // Missing `top` falls back to the layout default (not wall), so shallow
    // mid-uppers can differ from deep ceiling cabinets.
    top: asFinish(raw?.groupFinish?.top ?? d.groupFinish.top),
  };
  const overrides: Record<string, FinishId> = {};
  for (const [k, v] of Object.entries(raw?.overrides ?? {})) {
    overrides[k] = asFinish(v);
  }
  return {
    groupFinish,
    overrides,
    cabinetInterior: asInterior(raw?.cabinetInterior, d.cabinetInterior),
    drawerInterior: asInterior(raw?.drawerInterior, d.drawerInterior),
    countertop: asCountertop(raw?.countertop),
    backsplash: asBacksplash(raw?.backsplash ?? raw?.countertop),
    sinkMount: raw?.sinkMount === "over" ? "over" : "under",
  };
};

/** Patch active appearance fields and the per-layout stash together. */
const withAppearance = (
  s: KitchenConfig,
  patch: Partial<LayoutAppearance>,
): Partial<KitchenConfig> => {
  const next = { ...appearanceFromState(s), ...patch };
  if (patch.groupFinish) {
    next.groupFinish = { ...s.groupFinish, ...patch.groupFinish };
  }
  if (patch.overrides) {
    next.overrides = patch.overrides;
  }
  return {
    ...next,
    appearances: { ...s.appearances, [s.layoutId]: next },
  };
};

export const defaultConfig = (): KitchenConfig => {
  const appearance = defaultAppearance();
  return {
    layoutId: DEFAULT_LAYOUT_ID,
    appearances: { [DEFAULT_LAYOUT_ID]: appearance },
    ...appearance,
    handle: "handleless",
    circuits: defaultCircuits(),
    open: {},
    selectedId: null,
    show: {
      ceiling: false,
      wallUnits: true,
      dimensions: false,
      clearances: false,
      cardinals: true,
      human: true,
      furniture: false,
      contactShadows: true,
    },
    humanHeight: 1750,
    presentation: false,
    autoOrbit: false,
    forcedDimensions: false,
  };
};

export type CameraMode = "orbit" | "walk";

type KitchenStore = KitchenConfig & {
  cameraMode: CameraMode;
  setLayout: (id: LayoutId) => void;
  setGroupFinish: (kind: FinishGroupKind, id: FinishId) => void;
  setOverride: (moduleId: string, id: FinishId) => void;
  clearOverride: (moduleId: string) => void;
  setCabinetInterior: (id: InteriorId) => void;
  setDrawerInterior: (id: InteriorId) => void;
  setCountertop: (id: CountertopId) => void;
  setBacksplash: (id: BacksplashId) => void;
  setSinkMount: (mount: SinkMount) => void;
  setHandle: (id: HandleId) => void;
  setCircuitOn: (id: string, on: boolean) => void;
  setCircuitTemp: (id: string, tempK: TempK) => void;
  toggleOpen: (id: string) => void;
  setOpenAll: (open: boolean) => void;
  select: (id: string | null) => void;
  setShow: (key: keyof KitchenConfig["show"], value: boolean) => void;
  setHumanHeight: (mm: number) => void;
  setPresentation: (on: boolean) => void;
  setAutoOrbit: (on: boolean) => void;
  setForcedDimensions: (on: boolean) => void;
  setCameraMode: (mode: CameraMode) => void;
  resetToDefaults: () => void;
  resolveFinish: (moduleId: string, kind: FinishGroupKind) => FinishId;
  applyFinish: (id: FinishId) => void;
};

export const useKitchen = create<KitchenStore>()(
  persist(
    (set, get) => ({
      ...defaultConfig(),
      cameraMode: "orbit" as CameraMode,
      setLayout: (id) => {
        const s = get();
        if (id === s.layoutId) return;
        // Stash the layout we're leaving; load the target (or defaults)
        const appearances = {
          ...s.appearances,
          [s.layoutId]: appearanceFromState(s),
        };
        const next = normalizeAppearance(appearances[id], id);
        set({
          layoutId: id,
          appearances: { ...appearances, [id]: next },
          ...next,
          selectedId: null,
          open: {},
        });
      },
      setGroupFinish: (kind, id) =>
        set((s) =>
          withAppearance(s, {
            groupFinish: { ...s.groupFinish, [kind]: id },
          }),
        ),
      setOverride: (moduleId, id) =>
        set((s) =>
          withAppearance(s, {
            overrides: { ...s.overrides, [moduleId]: id },
          }),
        ),
      clearOverride: (moduleId) =>
        set((s) => {
          const overrides = { ...s.overrides };
          delete overrides[moduleId];
          return withAppearance(s, { overrides });
        }),
      setCabinetInterior: (id) =>
        set((s) => withAppearance(s, { cabinetInterior: id })),
      setDrawerInterior: (id) =>
        set((s) => withAppearance(s, { drawerInterior: id })),
      setCountertop: (id) => set((s) => withAppearance(s, { countertop: id })),
      setBacksplash: (id) => set((s) => withAppearance(s, { backsplash: id })),
      setSinkMount: (mount) =>
        set((s) => withAppearance(s, { sinkMount: mount })),
      setHandle: (id) => set({ handle: id }),
      setCircuitOn: (id, on) =>
        set((s) => ({
          circuits: { ...s.circuits, [id]: { ...s.circuits[id], on } },
        })),
      setCircuitTemp: (id, tempK) =>
        set((s) => ({
          circuits: { ...s.circuits, [id]: { ...s.circuits[id], tempK } },
        })),
      toggleOpen: (id) =>
        set((s) => {
          const v = s.open[id];
          const currentlyOpen =
            v === false ? false : v === true || Boolean(s.open.__all);
          return {
            open: { ...s.open, [id]: !currentlyOpen },
          };
        }),
      setOpenAll: (open) =>
        set(() => ({
          open: open ? { __all: true } : ({} as Record<string, boolean>),
        })),
      select: (id) => set({ selectedId: id }),
      setShow: (key, value) =>
        set((s) => ({ show: { ...s.show, [key]: value } })),
      setHumanHeight: (mm) => set({ humanHeight: mm }),
      setPresentation: (on) => set({ presentation: on }),
      setAutoOrbit: (on) => set({ autoOrbit: on }),
      setForcedDimensions: (on) => set({ forcedDimensions: on }),
      setCameraMode: (mode) =>
        set({
          cameraMode: mode,
          // Walk and auto-orbit fight each other
          autoOrbit: mode === "walk" ? false : get().autoOrbit,
        }),
      resetToDefaults: () => {
        const s = get();
        const appearance = defaultAppearanceFor(s.layoutId);
        set({
          ...appearance,
          appearances: { ...s.appearances, [s.layoutId]: appearance },
          handle: "handleless",
          circuits: defaultCircuits(),
          open: {},
          selectedId: null,
          show: defaultConfig().show,
          humanHeight: 1750,
          presentation: false,
          autoOrbit: false,
          forcedDimensions: false,
          cameraMode: "orbit",
          // Keep the current layout selection
          layoutId: s.layoutId,
        });
      },
      resolveFinish: (moduleId, kind) =>
        asFinish(get().overrides[moduleId] ?? get().groupFinish[kind]),
      applyFinish: (id) => {
        const { selectedId } = get();
        if (selectedId) {
          get().setOverride(selectedId, id);
        } else {
          set((s) =>
            withAppearance(s, {
              groupFinish: { base: id, wall: id, tall: id, top: id },
            }),
          );
        }
      },
    }),
    {
      name: "kitchen-planner-v1",
      version: 11,
      // v7 adds selectable cabinet / drawer interiors
      // v8 defaults: Chromix stříbrný worktop / splash
      // v9 defaults: Logiq cabinets + light gray interior
      // v10 per-layout appearances
      // v11 split layouts: shallow mid-uppers Silk touch light grey; deep tops separate
      migrate: (persisted, from) => {
        const p = { ...(persisted as Partial<KitchenConfig>) };
        if (from < 6) {
          delete p.groupFinish;
          delete p.overrides;
        }
        if (from < 7) {
          delete (p as { cabinetInterior?: InteriorId }).cabinetInterior;
          delete (p as { drawerInterior?: InteriorId }).drawerInterior;
        }
        if (from < 8) {
          delete (p as { countertop?: CountertopId }).countertop;
          delete (p as { backsplash?: BacksplashId }).backsplash;
        }
        if (from < 9) {
          delete p.groupFinish;
          delete p.overrides;
          delete (p as { cabinetInterior?: InteriorId }).cabinetInterior;
        }
        if (from < 10) {
          // Seed the active layout's stash from the flat fields on first upgrade
          const layoutId = asLayoutId(p.layoutId);
          const seeded = normalizeAppearance(
            {
              groupFinish: p.groupFinish,
              overrides: p.overrides,
              cabinetInterior: p.cabinetInterior,
              drawerInterior: p.drawerInterior,
              countertop: p.countertop,
              backsplash: p.backsplash,
              sinkMount: p.sinkMount,
            },
            layoutId,
          );
          p.appearances = { [layoutId]: seeded };
        }
        if (from < 11) {
          const appearances = {
            ...(p.appearances as Partial<Record<LayoutId, LayoutAppearance>>),
          };
          for (const [key, raw] of Object.entries(appearances)) {
            const id = asLayoutId(key);
            const g = raw?.groupFinish;
            if (!g) continue;
            // Preserve previous shared wall colour on deep tops before we
            // retarget shallow mid-uppers on split layouts.
            const prevWall = asFinish(g.wall);
            const top = g.top != null ? asFinish(g.top) : prevWall;
            let wall = prevWall;
            if (
              SPLIT_LAYOUTS.includes(id) &&
              prevWall === DEFAULT_FINISH
            ) {
              wall = SPLIT_WALL_FINISH;
            }
            appearances[id] = normalizeAppearance(
              {
                ...raw,
                groupFinish: { ...g, wall, top },
              },
              id,
            );
          }
          p.appearances = appearances;
          if (p.groupFinish) {
            const g = p.groupFinish;
            const layoutId = asLayoutId(p.layoutId);
            const prevWall = asFinish(g.wall);
            p.groupFinish = {
              ...g,
              top: g.top != null ? asFinish(g.top) : prevWall,
              wall:
                SPLIT_LAYOUTS.includes(layoutId) && prevWall === DEFAULT_FINISH
                  ? SPLIT_WALL_FINISH
                  : prevWall,
            };
          }
        }
        return p as KitchenConfig;
      },
      partialize: (s) => ({
        layoutId: s.layoutId,
        appearances: {
          ...s.appearances,
          [s.layoutId]: appearanceFromState(s),
        },
        // Flat fields kept for older tabs / debugging; merge prefers appearances
        groupFinish: s.groupFinish,
        overrides: s.overrides,
        cabinetInterior: s.cabinetInterior,
        drawerInterior: s.drawerInterior,
        countertop: s.countertop,
        backsplash: s.backsplash,
        sinkMount: s.sinkMount,
        handle: "handleless" as HandleId,
        circuits: s.circuits,
        show: s.show,
        humanHeight: s.humanHeight,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<KitchenConfig>;
        const defaults = defaultConfig();
        const layoutId = asLayoutId(p.layoutId);
        const appearances: Partial<Record<LayoutId, LayoutAppearance>> = {};
        for (const [k, v] of Object.entries(p.appearances ?? {})) {
          appearances[asLayoutId(k)] = normalizeAppearance(v, asLayoutId(k));
        }
        // Fallback if stash missing for the active layout
        if (!appearances[layoutId]) {
          appearances[layoutId] = normalizeAppearance(
            {
              groupFinish: p.groupFinish,
              overrides: p.overrides,
              cabinetInterior: p.cabinetInterior,
              drawerInterior: p.drawerInterior,
              countertop: p.countertop,
              backsplash: p.backsplash,
              sinkMount: p.sinkMount,
            },
            layoutId,
          );
        }
        const active = appearances[layoutId] ?? defaultAppearanceFor(layoutId);
        return {
          ...current,
          ...defaults,
          ...p,
          handle: "handleless",
          layoutId,
          appearances,
          ...active,
          circuits: { ...defaults.circuits, ...p.circuits },
          show: { ...defaults.show, ...p.show },
          open: {},
          selectedId: null,
          presentation: false,
          autoOrbit: false,
          forcedDimensions: false,
          cameraMode: "orbit" as const,
        };
      },
    },
  ),
);
