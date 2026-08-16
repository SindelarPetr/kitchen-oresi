import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  APPLIANCES,
  BACKSPLASHES,
  COUNTERTOPS,
  DEFAULT_CABINET_INTERIOR,
  DEFAULT_DRAWER_INTERIOR,
  FINISHES,
  INTERIORS,
  STUDIOS,
  asStudioId,
  type BacksplashId,
  type CountertopId,
  type FinishId,
  type HandleId,
  type InteriorId,
  type StudioId,
  type TempK,
} from "../catalog";
import { FEATURES } from "../features";
import { LIGHTING } from "../data/lighting";
import { DEFAULT_LAYOUT_ID, asLayoutId } from "../data/layouts";
import type {
  FinishGroupKind,
  KitchenConfig,
  LayoutAppearance,
  LayoutId,
  SinkMount,
  DisplayMode,
  InspectTarget,
  MenuTabId,
  SheetSnap,
} from "../layout/types";

/** Preferred starting look: Oresi Logiq + Chromix, or the active studio defaults. */
const DEFAULT_STUDIO: StudioId = "oresi";
const DEFAULT_FINISH: FinishId = STUDIOS.oresi.defaults.finish as FinishId;
const DEFAULT_COUNTERTOP: CountertopId = STUDIOS.oresi.defaults
  .countertop as CountertopId;
const DEFAULT_BACKSPLASH: BacksplashId = DEFAULT_COUNTERTOP;
const DEFAULT_SINK = STUDIOS.oresi.defaults.sink;

const MENU_TABS = new Set<MenuTabId>([
  "layout",
  "materials",
  "fixtures",
  "view",
  "guides",
]);

/** Drop IKEA catalog picks when that studio is feature-flagged off. */
const allowStudio = (studio: StudioId | undefined): boolean =>
  studio !== "ikea" || FEATURES.ikeaStudio;

const asFinish = (id: unknown): FinishId => {
  if (typeof id === "string" && id in FINISHES) {
    const finish = FINISHES[id as FinishId];
    if (allowStudio(finish.studio)) return id as FinishId;
  }
  return DEFAULT_FINISH;
};

const asCountertop = (id: unknown): CountertopId => {
  if (typeof id === "string" && id in COUNTERTOPS) {
    const top = COUNTERTOPS[id as CountertopId];
    if (allowStudio(top.studio)) return id as CountertopId;
  }
  return DEFAULT_COUNTERTOP;
};

const asBacksplash = (id: unknown): BacksplashId => {
  if (typeof id === "string" && id in BACKSPLASHES) {
    const splash = BACKSPLASHES[id as BacksplashId];
    if (allowStudio(splash.studio)) return id as BacksplashId;
  }
  return DEFAULT_BACKSPLASH;
};

const asInterior = (id: unknown, fallback: InteriorId): InteriorId =>
  typeof id === "string" && id in INTERIORS ? (id as InteriorId) : fallback;

const asSink = (id: unknown, fallback: string): string => {
  if (typeof id === "string" && APPLIANCES[id]?.bowls) {
    if (allowStudio(APPLIANCES[id].studio)) return id;
  }
  return fallback;
};

const defaultCircuits = (): KitchenConfig["circuits"] => {
  const circuits: KitchenConfig["circuits"] = {};
  for (const c of LIGHTING.circuits) {
    circuits[c.id] = { on: c.on, tempK: c.tempK };
  }
  return circuits;
};

const defaultAppearanceFor = (
  _layoutId?: LayoutId,
  studio: StudioId = DEFAULT_STUDIO,
): LayoutAppearance => {
  const d = STUDIOS[studio].defaults;
  const finish = asFinish(d.finish);
  const countertop = asCountertop(d.countertop);
  return {
    groupFinish: {
      base: finish,
      wall: finish,
      tall: finish,
      top: finish,
    },
    overrides: {},
    cabinetInterior: DEFAULT_CABINET_INTERIOR,
    drawerInterior: DEFAULT_DRAWER_INTERIOR,
    countertop,
    backsplash: asBacksplash(d.countertop),
    sinkMount: "under",
    sinkId: asSink("sink-single-wide", DEFAULT_SINK),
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
  sinkId: string;
}): LayoutAppearance => ({
  groupFinish: { ...s.groupFinish },
  overrides: { ...s.overrides },
  cabinetInterior: s.cabinetInterior,
  drawerInterior: s.drawerInterior,
  countertop: s.countertop,
  backsplash: s.backsplash,
  sinkMount: s.sinkMount,
  sinkId: s.sinkId,
});

const normalizeAppearance = (
  raw: Partial<LayoutAppearance> | undefined,
  layoutId?: LayoutId,
  studio: StudioId = DEFAULT_STUDIO,
): LayoutAppearance => {
  const d = defaultAppearanceFor(layoutId, studio);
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
    countertop: asCountertop(raw?.countertop ?? d.countertop),
    backsplash: asBacksplash(raw?.backsplash ?? raw?.countertop ?? d.backsplash),
    sinkMount: "under",
    sinkId: (() => {
      const sink = asSink(raw?.sinkId, d.sinkId);
      // Wide single-bowl bay — upgrade legacy small / double picks
      if (
        sink === "sink-single" ||
        sink === "sink-double" ||
        sink === "sink-double-wide"
      ) {
        return "sink-single-wide";
      }
      return sink;
    })(),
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
    preferredStudio: DEFAULT_STUDIO,
    handle: "j-pull",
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
      contactShadows: false,
      bloom: false,
    },
    humanHeight: 1750,
    presentation: false,
    autoOrbit: false,
    forcedDimensions: false,
    menuTab: "layout",
    menuCollapsed: false,
    sheetSnap: "collapsed",
  };
};

export type CameraMode = "orbit" | "walk";

type KitchenStore = KitchenConfig & {
  cameraMode: CameraMode;
  displayMode: DisplayMode;
  inspect: InspectTarget | null;
  setLayout: (id: LayoutId) => void;
  setGroupFinish: (kind: FinishGroupKind, id: FinishId) => void;
  setOverride: (moduleId: string, id: FinishId) => void;
  clearOverride: (moduleId: string) => void;
  setCabinetInterior: (id: InteriorId) => void;
  setDrawerInterior: (id: InteriorId) => void;
  setCountertop: (id: CountertopId) => void;
  setBacksplash: (id: BacksplashId) => void;
  setSinkId: (id: string) => void;
  setPreferredStudio: (id: StudioId) => void;
  setHandle: (id: HandleId) => void;
  setCircuitOn: (id: string, on: boolean) => void;
  setCircuitTemp: (id: string, tempK: TempK) => void;
  toggleOpen: (id: string) => void;
  setOpenAll: (open: boolean) => void;
  select: (id: string | null) => void;
  setInspect: (target: InspectTarget | null) => void;
  setDisplayMode: (mode: DisplayMode) => void;
  setShow: (key: keyof KitchenConfig["show"], value: boolean) => void;
  setHumanHeight: (mm: number) => void;
  setPresentation: (on: boolean) => void;
  setAutoOrbit: (on: boolean) => void;
  setForcedDimensions: (on: boolean) => void;
  setCameraMode: (mode: CameraMode) => void;
  setMenuTab: (id: MenuTabId) => void;
  setMenuCollapsed: (on: boolean) => void;
  setSheetSnap: (snap: SheetSnap) => void;
  resetToDefaults: () => void;
  resolveFinish: (moduleId: string, kind: FinishGroupKind) => FinishId;
  applyFinish: (id: FinishId) => void;
};

export const useKitchen = create<KitchenStore>()(
  persist(
    (set, get) => ({
      ...defaultConfig(),
      cameraMode: "orbit" as CameraMode,
      displayMode: "scene" as DisplayMode,
      inspect: null as InspectTarget | null,
      setLayout: (id) => {
        const s = get();
        if (id === s.layoutId) return;
        // Stash the layout we're leaving; load the target (or defaults)
        const appearances = {
          ...s.appearances,
          [s.layoutId]: appearanceFromState(s),
        };
        const next = normalizeAppearance(appearances[id], id, s.preferredStudio);
        set({
          layoutId: id,
          appearances: { ...appearances, [id]: next },
          ...next,
          selectedId: null,
          inspect: null,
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
      setSinkId: (id) => set((s) => withAppearance(s, { sinkId: id })),
      setPreferredStudio: (id) => set({ preferredStudio: asStudioId(id) }),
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
      select: (id) =>
        set({
          selectedId: id,
          inspect: id ? { kind: "module", id } : null,
        }),
      setInspect: (target) =>
        set({
          inspect: target,
          selectedId:
            target == null
              ? null
              : target.kind === "module"
                ? target.id
                : target.kind === "shelf" || target.kind === "drawer"
                  ? target.moduleId
                  : null,
        }),
      setDisplayMode: (mode) =>
        set({
          displayMode: mode,
          // Leave walk when opening the 2D plan
          cameraMode: mode === "plan" ? "orbit" : get().cameraMode,
        }),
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
          displayMode: "scene",
        }),
      setMenuTab: (id) => set({ menuTab: id }),
      setMenuCollapsed: (on) => set({ menuCollapsed: on }),
      setSheetSnap: (snap) => set({ sheetSnap: snap }),
      resetToDefaults: () => {
        const s = get();
        const appearance = defaultAppearanceFor(s.layoutId, s.preferredStudio);
        set({
          ...appearance,
          appearances: { ...s.appearances, [s.layoutId]: appearance },
          handle: "j-pull",
          circuits: defaultCircuits(),
          open: {},
          selectedId: null,
          inspect: null,
          show: defaultConfig().show,
          humanHeight: 1750,
          presentation: false,
          autoOrbit: false,
          forcedDimensions: false,
          cameraMode: "orbit",
          displayMode: "scene",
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
      version: 15,
      // v7 adds selectable cabinet / drawer interiors
      // v8 defaults: Chromix stříbrný worktop / splash
      // v9 defaults: Logiq cabinets + light gray interior
      // v10 per-layout appearances
      // v11 split layouts: shallow mid-uppers Silk touch light grey; deep tops separate
      // v12 kitchen studios (Oresi | Ikea) + selectable sink
      // v13 IKEA studio behind FEATURES.ikeaStudio (off → coerce to Oresi)
      // v14 bloom + real shadows default off
      // v15 default menu tab is Layout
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
            const prevWall = asFinish(g.wall);
            const top = g.top != null ? asFinish(g.top) : prevWall;
            appearances[id] = normalizeAppearance(
              {
                ...raw,
                groupFinish: { ...g, wall: prevWall, top },
              },
              id,
            );
          }
          p.appearances = appearances;
          if (p.groupFinish) {
            const g = p.groupFinish;
            const prevWall = asFinish(g.wall);
            p.groupFinish = {
              ...g,
              top: g.top != null ? asFinish(g.top) : prevWall,
              wall: prevWall,
            };
          }
        }
        if (from < 12) {
          p.preferredStudio = asStudioId(p.preferredStudio);
          const appearances = {
            ...(p.appearances as Partial<Record<LayoutId, LayoutAppearance>>),
          };
          for (const [key, raw] of Object.entries(appearances)) {
            appearances[asLayoutId(key)] = normalizeAppearance(
              { ...raw, sinkId: raw?.sinkId ?? DEFAULT_SINK },
              asLayoutId(key),
              asStudioId(p.preferredStudio),
            );
          }
          p.appearances = appearances;
          if (!p.sinkId) p.sinkId = DEFAULT_SINK;
        }
        if (from < 13 || !FEATURES.ikeaStudio) {
          p.preferredStudio = asStudioId(p.preferredStudio);
        }
        if (from < 14) {
          p.show = {
            ...defaultConfig().show,
            ...p.show,
            bloom: false,
            contactShadows: false,
          };
        }
        if (from < 15) {
          p.menuTab = "layout";
        }
        const layoutId = asLayoutId(p.layoutId);
        const studio = asStudioId(p.preferredStudio);
        const appearances: Partial<Record<LayoutId, LayoutAppearance>> = {};
        for (const [k, v] of Object.entries(p.appearances ?? {})) {
          appearances[asLayoutId(k)] = normalizeAppearance(
            v,
            asLayoutId(k),
            studio,
          );
        }
        if (!appearances[layoutId]) {
          appearances[layoutId] = normalizeAppearance(
            undefined,
            layoutId,
            studio,
          );
        }
        p.layoutId = layoutId;
        p.preferredStudio = studio;
        p.appearances = appearances;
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
        sinkId: s.sinkId,
        preferredStudio: s.preferredStudio,
        handle: "j-pull" as HandleId,
        circuits: s.circuits,
        show: s.show,
        humanHeight: s.humanHeight,
        menuTab: s.menuTab,
        menuCollapsed: s.menuCollapsed,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<KitchenConfig>;
        const defaults = defaultConfig();
        const layoutId = asLayoutId(p.layoutId);
        const studio = asStudioId(p.preferredStudio);
        const appearances: Partial<Record<LayoutId, LayoutAppearance>> = {};
        for (const [k, v] of Object.entries(p.appearances ?? {})) {
          appearances[asLayoutId(k)] = normalizeAppearance(
            v,
            asLayoutId(k),
            studio,
          );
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
              sinkId: p.sinkId,
            },
            layoutId,
            studio,
          );
        }
        const active =
          appearances[layoutId] ?? defaultAppearanceFor(layoutId, studio);
        return {
          ...current,
          ...defaults,
          ...p,
          handle: "j-pull",
          preferredStudio: studio,
          layoutId,
          appearances: {
            ...appearances,
            [layoutId]: active,
          },
          ...active,
          circuits: { ...defaults.circuits, ...p.circuits },
          show: { ...defaults.show, ...p.show },
          open: {},
          selectedId: null,
          inspect: null,
          presentation: false,
          autoOrbit: false,
          forcedDimensions: false,
          cameraMode: "orbit" as const,
          displayMode: "scene" as const,
          menuTab: MENU_TABS.has(p.menuTab as MenuTabId)
            ? (p.menuTab as MenuTabId)
            : defaults.menuTab,
          menuCollapsed: Boolean(p.menuCollapsed),
          sheetSnap: "collapsed" as const,
        };
      },
    },
  ),
);
