import { Outlines } from "@react-three/drei";
import type { FurnitureId } from "../../model/furniture";
import { useKitchen } from "../../state/useKitchen";

/** Goes inside the mesh that stands for the whole piece. */
export const SelectedOutline = ({ id }: { id: FurnitureId }) => {
  const selected = useKitchen((s) => s.selectedId === id);
  return selected ? <Outlines thickness={2} color="#4ea1ff" /> : null;
};
