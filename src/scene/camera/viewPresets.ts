import { ROOM } from "../../model/room";
import { mm } from "../../model/units";

export type ViewPresetId =
  | "overview"
  | "flat"
  | "top"
  | "kitchen"
  | "living"
  | "workspace"
  | "dining"
  | "hall"
  | "bedroom"
  | "bathroom"
  | "loggia"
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
  /** Outside view: back the camera off when the screen is narrow. */
  fit?: boolean;
};

const livingCx = mm(ROOM.width / 2);
const livingCz = mm(ROOM.depth / 2);
const livingCy = mm(ROOM.height * 0.4);
const b = ROOM.bounds;
const aptCx = mm((b.minX + b.maxX) / 2);
const aptCz = mm((b.minZ + b.maxZ) / 2);
const aptSpanZ = mm(b.maxZ - b.minZ);

/**
 * View from the south that frames one room over its lowered walls.
 * `tilt` is the lean away from straight down, in radians.
 */
const roomView = (
  id: ViewPresetId,
  label: string,
  tilt = 0.49,
): ViewPreset => {
  const room = ROOM.rooms.find((r) => r.id === id);
  if (!room) throw new Error(`Unknown room: ${id}`);
  const xs = room.footprint.map(([x]) => x);
  const zs = room.footprint.map(([, z]) => z);
  const cx = mm((Math.min(...xs) + Math.max(...xs)) / 2);
  const cz = mm((Math.min(...zs) + Math.max(...zs)) / 2);
  const span = mm(
    Math.max(
      Math.max(...xs) - Math.min(...xs),
      Math.max(...zs) - Math.min(...zs),
    ),
  );
  const distance = span * 1.35 + 1.2;
  return {
    id,
    label,
    position: [
      cx,
      0.3 + distance * Math.cos(tilt),
      cz + distance * Math.sin(tilt),
    ],
    target: [cx, 0.3, cz],
    fit: true,
  };
};

export const VIEW_PRESETS: Record<ViewPresetId, ViewPreset> = {
  overview: {
    id: "overview",
    label: "Overview",
    position: [aptCx + 6.2, 4.4, aptCz + 6.2],
    target: [livingCx, livingCy * 0.5, livingCz],
    fit: true,
  },
  flat: {
    id: "flat",
    label: "Whole flat",
    position: [aptCx + 4.5, 12, aptCz + 9.5],
    target: [aptCx, 0, aptCz + 0.4],
    fit: true,
  },
  top: {
    id: "top",
    label: "Top-down",
    position: [aptCx, Math.max(12, aptSpanZ + 4), aptCz + 0.01],
    target: [aptCx, 0, aptCz],
    forceDimensions: true,
    fit: true,
  },
  kitchen: {
    id: "kitchen",
    label: "Kitchen",
    position: [4.7, 2.3, 4.1],
    target: [0.9, 1.05, 1.9],
  },
  living: roomView("living", "Living room"),
  workspace: {
    id: "workspace",
    label: "Workspace",
    position: [2.95, 1.95, 2.5],
    target: [4.65, 0.75, 0.5],
  },
  dining: {
    id: "dining",
    label: "Dining table",
    position: [2.6, 1.75, 1.5],
    target: [4.4, 0.6, 2.45],
  },
  hall: roomView("hall", "Entrance / hall"),
  bedroom: roomView("bedroom", "Bedroom"),
  // Nearly straight down, to see past the kitchen cabinets on its south side
  bathroom: roomView("bathroom", "Bathroom", 0.12),
  // From outside, over the corner of the parapet
  loggia: {
    id: "loggia",
    label: "Loggia",
    position: [9.5, 3.7, 5.3],
    target: [6.5, 0.4, 2],
    fit: true,
  },
  north: {
    id: "north",
    label: "North wall",
    position: [livingCx, 1.6, livingCz + 3.8],
    target: [livingCx, 1.2, 0.4],
  },
  east: {
    id: "east",
    label: "East wall",
    position: [livingCx - 3.5, 1.6, livingCz],
    target: [mm(ROOM.width) - 0.4, 1.2, livingCz],
  },
  south: {
    id: "south",
    label: "South wall",
    position: [livingCx, 1.6, livingCz - 3.5],
    target: [livingCx, 1.2, mm(ROOM.depth) - 0.4],
  },
  west: {
    id: "west",
    label: "West wall",
    position: [livingCx + 3.8, 1.6, livingCz],
    target: [0.4, 1.2, livingCz],
  },
};

/** Preset buttons in the View tab. */
export const VIEW_PRESET_GROUPS: Array<{
  title: string;
  ids: ViewPresetId[];
}> = [
  { title: "Camera", ids: ["overview", "flat", "top"] },
  { title: "Rooms", ids: ["kitchen", "living", "workspace", "dining", "hall", "bedroom", "bathroom", "loggia"] },
  { title: "Living room walls", ids: ["north", "east", "south", "west"] },
];

/** Width-to-height ratio the outside views are framed for. */
const FRAMED_ASPECT = 1.15;

/** Camera position for a preset on a screen of the given aspect ratio. */
export const presetPosition = (
  { position, target, fit }: ViewPreset,
  aspect: number,
): [number, number, number] => {
  if (!fit) return position;
  const k = Math.min(2.3, Math.max(1, FRAMED_ASPECT / aspect));
  return [
    target[0] + (position[0] - target[0]) * k,
    target[1] + (position[1] - target[1]) * k,
    target[2] + (position[2] - target[2]) * k,
  ];
};
