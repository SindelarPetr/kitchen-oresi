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
import type { KitchenConfig, SinkMount } from "../layout/types";

/** Preferred starting look: Logiq doors, silver Chromix worktop / splash. */
const DEFAULT_FINISH: FinishId = "dolti-logiq";
const DEFAULT_COUNTERTOP: CountertopId = "cl-chromix-stribrny";
const DEFAULT_BACKSPLASH: BacksplashId = "cl-chromix-stribrny";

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

export const defaultConfig = (): KitchenConfig => ({
  groupFinish: {
    base: DEFAULT_FINISH,
    wall: DEFAULT_FINISH,
    tall: DEFAULT_FINISH,
  },
  overrides: {},
  cabinetInterior: DEFAULT_CABINET_INTERIOR,
  drawerInterior: DEFAULT_DRAWER_INTERIOR,
  countertop: DEFAULT_COUNTERTOP,
  backsplash: DEFAULT_BACKSPLASH,
  sinkMount: "under",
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
});

export type CameraMode = "orbit" | "walk";

type KitchenStore = KitchenConfig & {
  cameraMode: CameraMode;
  setGroupFinish: (kind: "base" | "wall" | "tall", id: FinishId) => void;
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
  resolveFinish: (moduleId: string, kind: "base" | "wall" | "tall") => FinishId;
  applyFinish: (id: FinishId) => void;
};

export const useKitchen = create<KitchenStore>()(
  persist(
    (set, get) => ({
      ...defaultConfig(),
      cameraMode: "orbit" as CameraMode,
      setGroupFinish: (kind, id) =>
        set((s) => ({ groupFinish: { ...s.groupFinish, [kind]: id } })),
      setOverride: (moduleId, id) =>
        set((s) => ({ overrides: { ...s.overrides, [moduleId]: id } })),
      clearOverride: (moduleId) =>
        set((s) => {
          const overrides = { ...s.overrides };
          delete overrides[moduleId];
          return { overrides };
        }),
      setCabinetInterior: (id) => set({ cabinetInterior: id }),
      setDrawerInterior: (id) => set({ drawerInterior: id }),
      setCountertop: (id) => set({ countertop: id }),
      setBacksplash: (id) => set({ backsplash: id }),
      setSinkMount: (mount) => set({ sinkMount: mount }),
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
      resetToDefaults: () =>
        set({
          ...defaultConfig(),
          cameraMode: "orbit",
        }),
      resolveFinish: (moduleId, kind) =>
        asFinish(get().overrides[moduleId] ?? get().groupFinish[kind]),
      applyFinish: (id) => {
        const { selectedId } = get();
        if (selectedId) {
          get().setOverride(selectedId, id);
        } else {
          set({
            groupFinish: { base: id, wall: id, tall: id },
          });
        }
      },
    }),
    {
      name: "kitchen-planner-v1",
      version: 9,
      // v7 adds selectable cabinet / drawer interiors
      // v8 defaults: Chromix stříbrný worktop / splash
      // v9 defaults: Logiq cabinets + light gray interior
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
        return p as KitchenConfig;
      },
      partialize: (s) => ({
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
        const groupFinish = {
          base: asFinish(p.groupFinish?.base ?? defaults.groupFinish.base),
          wall: asFinish(p.groupFinish?.wall ?? defaults.groupFinish.wall),
          tall: asFinish(p.groupFinish?.tall ?? defaults.groupFinish.tall),
        };
        const overrides: Record<string, FinishId> = {};
        for (const [k, v] of Object.entries(p.overrides ?? {})) {
          overrides[k] = asFinish(v);
        }
        return {
          ...current,
          ...defaults,
          ...p,
          handle: "handleless",
          groupFinish,
          overrides,
          cabinetInterior: asInterior(
            p.cabinetInterior,
            defaults.cabinetInterior,
          ),
          drawerInterior: asInterior(p.drawerInterior, defaults.drawerInterior),
          countertop: asCountertop(p.countertop),
          backsplash: asBacksplash(p.backsplash ?? p.countertop),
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
