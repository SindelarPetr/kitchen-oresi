export type FurnitureId = "dining-table" | "dining-chair";

export type FurnitureDef = {
  id: FurnitureId;
  label: string;
  size: { width: number; depth: number; height: number };
  color: string;
  seatHeight?: number;
};

export const FURNITURE: Record<FurnitureId, FurnitureDef> = {
  "dining-table": {
    id: "dining-table",
    label: "Dining Table",
    size: { width: 1200, depth: 700, height: 750 },
    color: "#8b6b4a",
  },
  "dining-chair": {
    id: "dining-chair",
    label: "Dining Chair",
    size: { width: 420, depth: 460, height: 850 },
    color: "#6b5344",
    seatHeight: 450,
  },
};
