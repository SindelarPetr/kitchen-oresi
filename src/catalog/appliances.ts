import type { StudioId } from "./studios";

export type Mount = "floor" | "counter" | "wall" | "integrated";

export type OpenableSpec = {
  hinge: "left" | "right" | "drop";
  openAngle: number;
};

export type SinkMaterial = "stainless" | "ceramic" | "quartz";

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
  studio?: StudioId;
  /** Sinks: bowls in the basin. */
  bowls?: 1 | 2;
  sinkMaterial?: SinkMaterial;
  /** Sinks: cabinet must be at least this wide (mm). */
  minCabinetWidthMm?: number;
  compatibleBrands?: string[];
  compatibilityNote?: string;
};

/** European 60 cm niche — ovens, hobs, microwaves, hoods, dishwashers, fridges. */
export const NICHE_60_BRANDS = [
  "Bosch",
  "Siemens",
  "AEG",
  "Electrolux",
  "Whirlpool",
  "Beko",
  "Samsung",
  "Mora",
  "Miele",
  "IKEA LAGAN / MATTRADITION / UNDERVERK",
] as const;

const niche60 = [...NICHE_60_BRANDS];

export const APPLIANCES: Record<string, ApplianceDef> = {
  "appliance-dishwasher-600": {
    id: "appliance-dishwasher-600",
    label: "Dishwasher 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 820 },
    color: "#d0d2d5",
    openable: { hinge: "drop", openAngle: 70 },
    housing: "base-dishwasher-600",
    compatibleBrands: niche60,
    compatibilityNote:
      "60 cm fully integrated. Non-IKEA brands (Bosch, Siemens, AEG, Miele) usually need a sliding hinge (IKEA BEHJÄLPLIG or the appliance furniture-door kit). IKEA fronts cover an 80 mm plinth; this apartment uses 100 mm.",
  },
  "appliance-fridge-600": {
    id: "appliance-fridge-600",
    label: "Fridge 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 2000 },
    color: "#e8eaed",
    openable: { hinge: "left", openAngle: 95 },
    housing: "tall-fridge-600",
    compatibleBrands: niche60,
    compatibilityNote:
      "Fits a 60×60 ventilated tall housing. Check the door-slider kit and ventilation gap for the specific brand.",
  },
  "appliance-oven-600": {
    id: "appliance-oven-600",
    label: "Oven 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 595 },
    color: "#2a2a2a",
    openable: { hinge: "drop", openAngle: 70 },
    compatibleBrands: niche60,
    compatibilityNote:
      "Standard 60 cm niche: face ~595 mm high, body depth ≤550 mm. IKEA TILLREDA is portable — not built-in.",
  },
  "appliance-hob-600": {
    id: "appliance-hob-600",
    label: "Induction Hob 600",
    mount: "counter",
    size: { width: 560, depth: 490, height: 5 },
    color: "#0a0a0c",
    compatibleBrands: niche60,
    compatibilityNote: "60 cm hob cut-out. Confirm the exact cut-out in the appliance manual.",
  },
  "appliance-hood-600": {
    id: "appliance-hood-600",
    label: "Integrated Extractor 600",
    mount: "wall",
    size: { width: 600, depth: 300, height: 55 },
    color: "#c8ccd0",
    compatibleBrands: niche60,
    compatibilityNote:
      "Under-cabinet 60 cm extractors fit dimensionally. Check chamber depth and duct routing. IKEA UTDRAG / MÅNGSBO / UNDERVERK are METOD-sized.",
  },
  "appliance-microwave-600": {
    id: "appliance-microwave-600",
    label: "Microwave 600",
    mount: "integrated",
    size: { width: 600, depth: 560, height: 380 },
    color: "#1f1f1f",
    openable: { hinge: "left", openAngle: 95 },
    compatibleBrands: niche60,
    compatibilityNote: "60 cm built-in microwave niche. Compact TILLREDA units are not built-in.",
  },
  "sink-single": {
    id: "sink-single",
    label: "Single bowl sink",
    studio: "oresi",
    mount: "counter",
    // Wide single bowl — fits a 600 bay; leaves deck in wider bays
    size: { width: 540, depth: 380, height: 170 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 600,
  },
  /** Large single bowl for a 900–1000 mm sink bay. */
  "sink-single-wide": {
    id: "sink-single-wide",
    label: "Single bowl sink (wide)",
    studio: "oresi",
    mount: "counter",
    size: { width: 700, depth: 400, height: 180 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 900,
  },
  "sink-double": {
    id: "sink-double",
    label: "Double bowl sink",
    studio: "oresi",
    mount: "counter",
    size: { width: 700, depth: 400, height: 180 },
    color: "#c9ced4",
    bowls: 2,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 800,
  },
  /** Wider double bowl for a 1000 mm sink bay. */
  "sink-double-wide": {
    id: "sink-double-wide",
    label: "Double bowl sink (wide)",
    studio: "oresi",
    mount: "counter",
    size: { width: 860, depth: 420, height: 190 },
    color: "#c9ced4",
    bowls: 2,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 1000,
  },
  "ikea-hillesjon-56": {
    id: "ikea-hillesjon-56",
    label: "HILLESJÖN 56×46 stainless",
    studio: "ikea",
    mount: "counter",
    size: { width: 560, depth: 460, height: 180 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 600,
  },
  "ikea-kilsviken-56-black": {
    id: "ikea-kilsviken-56-black",
    label: "KILSVIKEN 56×46 black quartz",
    studio: "ikea",
    mount: "counter",
    size: { width: 560, depth: 460, height: 180 },
    color: "#2a2a2c",
    bowls: 1,
    sinkMaterial: "quartz",
    minCabinetWidthMm: 600,
  },
  "ikea-kilsviken-56-white": {
    id: "ikea-kilsviken-56-white",
    label: "KILSVIKEN 56×46 white quartz",
    studio: "ikea",
    mount: "counter",
    size: { width: 560, depth: 460, height: 180 },
    color: "#f2f0ea",
    bowls: 1,
    sinkMaterial: "quartz",
    minCabinetWidthMm: 600,
  },
  "ikea-kilsviken-56-beige": {
    id: "ikea-kilsviken-56-beige",
    label: "KILSVIKEN 56×46 beige quartz",
    studio: "ikea",
    mount: "counter",
    size: { width: 560, depth: 460, height: 180 },
    color: "#c4b49a",
    bowls: 1,
    sinkMaterial: "quartz",
    minCabinetWidthMm: 600,
  },
  "ikea-havsen-53": {
    id: "ikea-havsen-53",
    label: "HAVSEN 53×47 ceramic",
    studio: "ikea",
    mount: "counter",
    size: { width: 530, depth: 470, height: 200 },
    color: "#f4f2ee",
    bowls: 1,
    sinkMaterial: "ceramic",
    minCabinetWidthMm: 600,
  },
  "ikea-langudden-56": {
    id: "ikea-langudden-56",
    label: "LÅNGUDDEN 56×53 stainless",
    studio: "ikea",
    mount: "counter",
    size: { width: 560, depth: 530, height: 180 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 600,
  },
  "ikea-langudden-46": {
    id: "ikea-langudden-46",
    label: "LÅNGUDDEN 46×46 stainless",
    studio: "ikea",
    mount: "counter",
    size: { width: 460, depth: 460, height: 180 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 400,
  },
  "ikea-fyndig-46": {
    id: "ikea-fyndig-46",
    label: "FYNDIG 46×40 stainless",
    studio: "ikea",
    mount: "counter",
    size: { width: 460, depth: 400, height: 180 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 400,
  },
  "ikea-langudden-75": {
    id: "ikea-langudden-75",
    label: "LÅNGUDDEN 75×53 double stainless",
    studio: "ikea",
    mount: "counter",
    size: { width: 750, depth: 530, height: 180 },
    color: "#c9ced4",
    bowls: 2,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 800,
  },
  "ikea-kilsviken-72": {
    id: "ikea-kilsviken-72",
    label: "KILSVIKEN 72×46 with drainer",
    studio: "ikea",
    mount: "counter",
    size: { width: 720, depth: 460, height: 180 },
    color: "#2a2a2c",
    bowls: 1,
    sinkMaterial: "quartz",
    minCabinetWidthMm: 800,
  },
  "ikea-vattudalen-69": {
    id: "ikea-vattudalen-69",
    label: "VATTUDALEN 69×47 with drainer",
    studio: "ikea",
    mount: "counter",
    size: { width: 690, depth: 470, height: 180 },
    color: "#c9ced4",
    bowls: 1,
    sinkMaterial: "stainless",
    minCabinetWidthMm: 800,
  },
  "ikea-havsen-apron-62": {
    id: "ikea-havsen-apron-62",
    label: "HAVSEN 62×48 apron front",
    studio: "ikea",
    mount: "counter",
    size: { width: 620, depth: 480, height: 200 },
    color: "#f4f2ee",
    bowls: 1,
    sinkMaterial: "ceramic",
    minCabinetWidthMm: 800,
  },
  "tap-arch": {
    id: "tap-arch",
    label: "Arch Tap",
    mount: "counter",
    size: { width: 40, depth: 180, height: 320 },
    color: "#d0d4d8",
  },
};

export const isSinkDef = (a: ApplianceDef) => Boolean(a.bowls);

export const SINKS = Object.values(APPLIANCES).filter(isSinkDef);

export const sinksForStudio = (studio: StudioId) =>
  SINKS.filter((s) => s.studio === studio);

export const sinkFitsCabinet = (sink: ApplianceDef, cabinetWidthMm: number) =>
  (sink.minCabinetWidthMm ?? 0) <= cabinetWidthMm;
