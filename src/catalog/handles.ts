export type HandleId =
  | "bar"
  | "knob"
  | "edge-pull"
  | "j-pull"
  | "handleless";

export type HandleDef = {
  id: HandleId;
  label: string;
  color: string;
  metalness: number;
  roughness: number;
};

export const HANDLES: Record<HandleId, HandleDef> = {
  bar: {
    id: "bar",
    label: "Bar",
    color: "#c0c4c8",
    metalness: 0.85,
    roughness: 0.25,
  },
  knob: {
    id: "knob",
    label: "Knob",
    color: "#c0c4c8",
    metalness: 0.85,
    roughness: 0.25,
  },
  "edge-pull": {
    id: "edge-pull",
    label: "Edge Pull",
    color: "#8a8e92",
    metalness: 0.7,
    roughness: 0.35,
  },
  "j-pull": {
    id: "j-pull",
    label: "J-pull (integrated)",
    color: "#c4c8cc",
    metalness: 0.72,
    roughness: 0.3,
  },
  handleless: {
    id: "handleless",
    label: "Handleless",
    color: "#000000",
    metalness: 0,
    roughness: 1,
  },
};
