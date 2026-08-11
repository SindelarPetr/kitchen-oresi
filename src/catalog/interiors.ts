export type InteriorId =
  | "interior-warm-gray"
  | "interior-light-gray"
  | "interior-warm-white"
  | "interior-greige"
  | "interior-white";

export type InteriorDef = {
  id: InteriorId;
  label: string;
  color: string;
  roughness: number;
};

/**
 * Melamine / chipboard interiors — plain colours (no decor maps).
 * Defaults: carcass + shelves + drawers + backs = light gray.
 */
export const INTERIORS: Record<InteriorId, InteriorDef> = {
  "interior-warm-gray": {
    id: "interior-warm-gray",
    label: "Light warm gray",
    color: "#d8d2ca",
    roughness: 0.78,
  },
  "interior-light-gray": {
    id: "interior-light-gray",
    label: "Light gray",
    // Mid light gray — #e2e3e5 washed out to white under the HDRI
    color: "#b4b6ba",
    roughness: 0.82,
  },
  "interior-warm-white": {
    id: "interior-warm-white",
    label: "Warm white",
    color: "#f2efe8",
    roughness: 0.75,
  },
  "interior-greige": {
    id: "interior-greige",
    label: "Greige",
    color: "#cfc8be",
    roughness: 0.78,
  },
  "interior-white": {
    id: "interior-white",
    label: "White",
    color: "#f5f5f5",
    roughness: 0.72,
  },
};

export const DEFAULT_CABINET_INTERIOR: InteriorId = "interior-light-gray";
export const DEFAULT_DRAWER_INTERIOR: InteriorId = "interior-light-gray";
