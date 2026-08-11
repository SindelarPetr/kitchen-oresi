export type SurfaceId = "floor-oak" | "wall-warm-white" | "splash-metro-white";

export type SurfaceKind = "floor" | "wall" | "backsplash";

export type Surface = {
  id: SurfaceId;
  label: string;
  kind: SurfaceKind;
  color: string;
  roughness: number;
  metalness: number;
};

export const SURFACES: Record<SurfaceId, Surface> = {
  "floor-oak": {
    id: "floor-oak",
    // Solcora+ River Oak Po (56234 / 56014) — https://solcora.com/collection/river-oak/po-3/
    label: "River Oak Po",
    kind: "floor",
    // Cool grey-beige (matches product swatch; not warm honey oak)
    color: "#c9c6be",
    roughness: 0.78,
    metalness: 0,
  },
  "wall-warm-white": {
    id: "wall-warm-white",
    label: "Soft White Paint",
    kind: "wall",
    // Neutral off-white — the old warm beige tinted the whole room yellow
    color: "#eef0f1",
    roughness: 0.94,
    metalness: 0,
  },
  "splash-metro-white": {
    id: "splash-metro-white",
    label: "White Metro Tile",
    kind: "backsplash",
    color: "#f7f7f5",
    roughness: 0.4,
    metalness: 0.05,
  },
};

export const FLOOR = SURFACES["floor-oak"];
export const WALL_PAINT = SURFACES["wall-warm-white"];
export const BACKSPLASH = SURFACES["splash-metro-white"];
