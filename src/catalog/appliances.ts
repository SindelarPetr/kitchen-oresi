export type Mount = "floor" | "counter" | "wall" | "integrated";

export type OpenableSpec = {
  hinge: "left" | "right" | "drop";
  openAngle: number;
};

export type ApplianceDef = {
  id: string;
  label: string;
  mount: Mount;
  size: { width: number; depth: number; height: number };
  color: string;
  /** Optional glTF path under /public/models — omit until the file exists. */
  model?: string;
  openable?: OpenableSpec;
  /** Catalog cabinet that houses this integrated appliance. */
  housing?: string;
};

export const APPLIANCES: Record<string, ApplianceDef> = {
  "appliance-dishwasher-600": {
    id: "appliance-dishwasher-600",
    label: "Dishwasher 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 820 },
    color: "#d0d2d5",
    openable: { hinge: "drop", openAngle: 70 },
    housing: "base-dishwasher-600",
  },
  "appliance-fridge-600": {
    id: "appliance-fridge-600",
    label: "Fridge 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 2000 },
    color: "#e8eaed",
    openable: { hinge: "left", openAngle: 95 },
    housing: "tall-fridge-600",
  },
  "appliance-oven-600": {
    id: "appliance-oven-600",
    label: "Oven 600",
    mount: "integrated",
    // Face is flush to a 600 column; body fills the carcass depth
    size: { width: 600, depth: 560, height: 595 },
    color: "#2a2a2a",
    openable: { hinge: "drop", openAngle: 70 },
  },
  "appliance-hob-600": {
    id: "appliance-hob-600",
    label: "Induction Hob 600",
    mount: "counter",
    // Glass thickness only — flush with the worktop surface
    size: { width: 560, depth: 490, height: 5 },
    color: "#0a0a0c",
  },
  "appliance-hood-600": {
    id: "appliance-hood-600",
    label: "Integrated Extractor 600",
    mount: "wall",
    // Slim under-cabinet body — does not project below the wall unit
    size: { width: 600, depth: 300, height: 55 },
    color: "#c8ccd0",
  },
  "appliance-microwave-600": {
    id: "appliance-microwave-600",
    label: "Microwave 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 380 },
    color: "#1f1f1f",
    // Left hinge when facing the appliance (see BEFORE_PURCHASE.md)
    openable: { hinge: "left", openAngle: 95 },
  },
  "sink-single": {
    id: "sink-single",
    label: "Single Bowl Sink",
    mount: "counter",
    // Fits base-sink-600 with worktop overhang
    size: { width: 480, depth: 400, height: 180 },
    color: "#c9ced4",
  },
  "sink-double": {
    id: "sink-double",
    label: "Double Bowl Sink",
    mount: "counter",
    size: { width: 700, depth: 400, height: 180 },
    color: "#c9ced4",
  },
  "tap-arch": {
    id: "tap-arch",
    label: "Arch Tap",
    mount: "counter",
    size: { width: 40, depth: 180, height: 320 },
    color: "#d0d4d8",
  },
};
