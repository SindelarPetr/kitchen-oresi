export type LightFittingId = "downlight-trim" | "pendant-dome" | "led-strip";

export type LightFittingDef = {
  id: LightFittingId;
  label: string;
  trimColor: string;
  emissiveBoost: number;
  /** Pendant shade radius / downlight outer radius in mm. */
  radius: number;
  /** Pendant shade height in mm. */
  height?: number;
  /**
   * Real scene-light intensity when on (RectAreaLight for LED strips).
   * Ceiling trims stay emissive-only (0).
   */
  lightIntensity?: number;
};

export const LIGHTS: Record<LightFittingId, LightFittingDef> = {
  "downlight-trim": {
    id: "downlight-trim",
    label: "Recessed Downlight",
    trimColor: "#e8e8e8",
    emissiveBoost: 1.35,
    radius: 55,
  },
  "pendant-dome": {
    id: "pendant-dome",
    label: "Dome Pendant",
    trimColor: "#2a2a2a",
    emissiveBoost: 1.6,
    radius: 180,
    height: 120,
  },
  "led-strip": {
    id: "led-strip",
    label: "Under-cabinet LED",
    trimColor: "#dfe4ea",
    emissiveBoost: 2.2,
    radius: 0,
    lightIntensity: 28,
  },
};

export type TempK = 2700 | 3000 | 4000;
export const TEMP_OPTIONS: TempK[] = [2700, 3000, 4000];
