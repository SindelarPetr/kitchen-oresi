import { ROOM } from "../data/room";
import { mm } from "../units";

export type ViewPresetId =
  | "overview"
  | "top"
  | "north"
  | "east"
  | "south"
  | "west";

export type ViewPreset = {
  id: ViewPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  forceDimensions?: boolean;
};

const cx = mm(ROOM.width / 2);
const cz = mm(ROOM.depth / 2);
const cy = mm(ROOM.height * 0.4);

export const VIEW_PRESETS: Record<ViewPresetId, ViewPreset> = {
  overview: {
    id: "overview",
    label: "Overview",
    position: [cx + 4.5, 3.2, cz + 4.5],
    target: [cx, cy * 0.5, cz],
  },
  top: {
    id: "top",
    label: "Top-down",
    position: [cx, 8, cz + 0.01],
    target: [cx, 0, cz],
    forceDimensions: true,
  },
  north: {
    id: "north",
    label: "North wall",
    position: [cx, 1.6, cz + 3.8],
    target: [cx, 1.2, 0.4],
  },
  east: {
    id: "east",
    label: "East wall",
    position: [cx - 3.5, 1.6, cz],
    target: [mm(ROOM.width) - 0.4, 1.2, cz],
  },
  south: {
    id: "south",
    label: "South wall",
    position: [cx, 1.6, cz - 3.5],
    target: [cx, 1.2, mm(ROOM.depth) - 0.4],
  },
  west: {
    id: "west",
    label: "West wall",
    position: [cx + 3.8, 1.6, cz],
    target: [0.4, 1.2, cz],
  },
};
