import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PERSON_IDS, type PersonId } from "../model/people";
import { TABLE_STYLE_IDS, type TableStyleId } from "../model/tables";
import type { WallHeightId } from "../model/wallHeight";

export const LED_TEMPS = [2700, 3000, 4000] as const;
export type LedTemp = (typeof LED_TEMPS)[number];

const WALL_IDS: readonly WallHeightId[] = ["low", "half", "full"];

const MENU_TABS = ["view", "kitchen", "person", "outlets"] as const;
export type MenuTabId = (typeof MENU_TABS)[number];

/** 3D scene or the 2D floor plan. */
export type DisplayMode = "scene" | "plan";

export type ShowState = {
  ceiling: boolean;
  /** Room names on the 3D floor. */
  roomLabels: boolean;
  wallUnits: boolean;
  /** Furniture of the flat and the loggia. */
  furniture: boolean;
  dimensions: boolean;
  clearances: boolean;
  cardinals: boolean;
  human: boolean;
  /** Sockets, switches, lights and pipes from the installation plan. */
  installations: boolean;
  /** Sun through the windows, with shadows and soft shading. */
  contactShadows: boolean;
  bloom: boolean;
};

/** Kept between visits. */
type Settings = {
  show: ShowState;
  walls: WallHeightId;
  led: { on: boolean; tempK: LedTemp };
  /** Who walks around the flat. */
  who: PersonId;
  /** Dining table being tried out. */
  table: TableStyleId;
  menuTab: MenuTabId;
  menuCollapsed: boolean;
};

type Session = {
  /** Opened fronts and doors by id; `__all` opens every kitchen front. */
  open: Record<string, boolean>;
  /** The desk is up for standing. */
  deskRaised: boolean;
  /** Unit id, the worktop, a piece of furniture, or an installation point. */
  selectedId: string | null;
  /** Camera travels with the person. */
  followPerson: boolean;
  presentation: boolean;
  autoOrbit: boolean;
  forcedDimensions: boolean;
  /** The menu sheet on a phone. */
  sheetOpen: boolean;
  displayMode: DisplayMode;
};

type Actions = {
  toggleOpen: (id: string) => void;
  setOpen: (ids: string[], open: boolean) => void;
  setOpenAll: (open: boolean) => void;
  setDeskRaised: (on: boolean) => void;
  select: (id: string | null) => void;
  setDisplayMode: (mode: DisplayMode) => void;
  setShow: (key: keyof ShowState, value: boolean) => void;
  setWalls: (id: WallHeightId) => void;
  setLed: (patch: Partial<Settings["led"]>) => void;
  setWho: (id: PersonId) => void;
  setTable: (id: TableStyleId) => void;
  setFollowPerson: (on: boolean) => void;
  setPresentation: (on: boolean) => void;
  setAutoOrbit: (on: boolean) => void;
  setForcedDimensions: (on: boolean) => void;
  setMenuTab: (id: MenuTabId) => void;
  setMenuCollapsed: (on: boolean) => void;
  setSheetOpen: (on: boolean) => void;
  resetToDefaults: () => void;
};

const defaultSettings = (): Settings => ({
  show: {
    ceiling: false,
    roomLabels: true,
    wallUnits: true,
    furniture: true,
    dimensions: false,
    clearances: false,
    cardinals: true,
    human: true,
    installations: true,
    contactShadows: true,
    bloom: false,
  },
  walls: "half",
  led: { on: true, tempK: 3000 },
  who: "man",
  table: "drum",
  menuTab: "view",
  menuCollapsed: false,
});

const defaultSession = (): Session => ({
  open: {},
  deskRaised: false,
  selectedId: null,
  followPerson: false,
  presentation: false,
  autoOrbit: false,
  forcedDimensions: false,
  sheetOpen: false,
  displayMode: "scene",
});

const oneOf = <T,>(options: readonly T[], value: unknown, fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;

const bool = (value: unknown, fallback: boolean) =>
  typeof value === "boolean" ? value : fallback;

/** Settings of version 16 that are now one choice. */
type OldWalls = { lowWall?: string; show?: { lowWalls?: boolean } };

const readWalls = (p: Partial<Settings>, fallback: WallHeightId): WallHeightId => {
  if (p.walls !== undefined) return oneOf(WALL_IDS, p.walls, fallback);
  const old = p as OldWalls;
  if (old.show?.lowWalls === false) return "full";
  return old.lowWall === "third" ? "low" : fallback;
};

/** Takes the known fields from whatever an older version stored. */
const readSettings = (stored: unknown): Settings => {
  const p = (stored ?? {}) as Partial<Settings>;
  const d = defaultSettings();
  const show = { ...d.show };
  for (const key of Object.keys(show) as Array<keyof ShowState>) {
    show[key] = bool(p.show?.[key], show[key]);
  }
  return {
    show,
    walls: show.ceiling ? "full" : readWalls(p, d.walls),
    led: {
      on: bool(p.led?.on, d.led.on),
      tempK: oneOf(LED_TEMPS, p.led?.tempK, d.led.tempK),
    },
    who: oneOf(PERSON_IDS, p.who, d.who),
    table: oneOf(TABLE_STYLE_IDS, p.table, d.table),
    menuTab: oneOf(MENU_TABS, p.menuTab, d.menuTab),
    menuCollapsed: bool(p.menuCollapsed, d.menuCollapsed),
  };
};

export const useKitchen = create<Settings & Session & Actions>()(
  persist(
    (set) => ({
      ...defaultSettings(),
      ...defaultSession(),
      toggleOpen: (id) =>
        set((s) => ({
          open: { ...s.open, [id]: !(s.open[id] ?? Boolean(s.open.__all)) },
        })),
      setOpen: (ids, open) =>
        set((s) => ({
          open: { ...s.open, ...Object.fromEntries(ids.map((id) => [id, open])) },
        })),
      setOpenAll: (open) =>
        set({ open: open ? { __all: true } : ({} as Record<string, boolean>) }),
      setDeskRaised: (on) => set({ deskRaised: on }),
      select: (id) => set({ selectedId: id }),
      setDisplayMode: (mode) => set({ displayMode: mode }),
      setShow: (key, value) =>
        set((s) => ({
          show: { ...s.show, [key]: value },
          // A ceiling needs whole walls under it
          walls: key === "ceiling" && value ? "full" : s.walls,
        })),
      setWalls: (id) =>
        set((s) => ({
          walls: id,
          show: id === "full" ? s.show : { ...s.show, ceiling: false },
        })),
      setLed: (patch) => set((s) => ({ led: { ...s.led, ...patch } })),
      setWho: (id) => set({ who: id }),
      setTable: (id) => set({ table: id }),
      setFollowPerson: (on) =>
        set((s) => ({
          followPerson: on,
          // Both steer the camera
          autoOrbit: on ? false : s.autoOrbit,
          show: on ? { ...s.show, human: true } : s.show,
        })),
      setPresentation: (on) => set({ presentation: on }),
      setAutoOrbit: (on) =>
        set((s) => ({
          autoOrbit: on,
          followPerson: on ? false : s.followPerson,
        })),
      setForcedDimensions: (on) => set({ forcedDimensions: on }),
      setMenuTab: (id) => set({ menuTab: id }),
      setMenuCollapsed: (on) => set({ menuCollapsed: on }),
      setSheetOpen: (on) => set({ sheetOpen: on }),
      resetToDefaults: () =>
        set((s) => ({
          ...defaultSettings(),
          ...defaultSession(),
          // Stay where the reset was pressed
          menuTab: s.menuTab,
          menuCollapsed: s.menuCollapsed,
          sheetOpen: s.sheetOpen,
        })),
    }),
    {
      name: "kitchen-planner-v1",
      // v20: realistic light is on unless it is switched off from now on
      // v21: dining table designs
      version: 21,
      migrate: (stored, version) => {
        const settings = readSettings(stored);
        return version < 20
          ? { ...settings, show: { ...settings.show, contactShadows: true } }
          : settings;
      },
      partialize: ({ show, walls, led, who, table, menuTab, menuCollapsed }) => ({
        show,
        walls,
        led,
        who,
        table,
        menuTab,
        menuCollapsed,
      }),
      merge: (persisted, current) => ({ ...current, ...readSettings(persisted) }),
    },
  ),
);
