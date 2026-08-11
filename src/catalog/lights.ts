export type LightFittingId = "downlight-trim" | "pendant-dome";

export type LightFittingDef = {
  id: LightFittingId;
  label: string;
  trimColor: string;
  emissiveBoost: number;
  /** Pendant shade radius / downlight outer radius in mm. */
  radius: number;
  /** Pendant shade height in mm. */
  height?: number;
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
};

export type TempK = 2700 | 3000 | 4000;
export const TEMP_OPTIONS: TempK[] = [2700, 3000, 4000];
