import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { useKitchen } from "../state/useKitchen";

/**
 * Open if explicitly true, or via __all (unless includeInOpenAll is false),
 * unless explicitly false.
 * Double-door leaves (-L / -R) inherit from the parent cabinet id.
 * Drawers, stacked fridge doors, and oven-column panels keep their own state.
 */
const isOpen = (id: string, includeInOpenAll = true) => {
  const s = useKitchen.getState().open;
  if (s[id] === false) return false;
  if (s[id] === true) return true;
  if (includeInOpenAll && s.__all) return true;
  // Only paired double-door leaves share the parent toggle
  const parent = id.replace(/-(L|R)$/, "");
  if (parent !== id) {
    if (s[parent] === false) return false;
    if (s[parent] === true) return true;
    if (includeInOpenAll && s.__all) return true;
  }
  return false;
};

/** Animates a group's rotation toward open/closed. Reads store each frame. */
export const useOpenRotation = (
  id: string,
  axis: "y" | "x" = "y",
  openAngle = (95 * Math.PI) / 180,
  sign = 1,
  includeInOpenAll = true,
) => {
  const ref = useRef<Group>(null);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const target = isOpen(id, includeInOpenAll) ? openAngle * sign : 0;
    if (axis === "y") {
      g.rotation.y = MathUtils.damp(g.rotation.y, target, 10, dt);
    } else {
      g.rotation.x = MathUtils.damp(g.rotation.x, target, 10, dt);
    }
  });

  return ref;
};

/** Pulls a drawer group out along +Z (cabinet local forward). */
export const useOpenTranslate = (
  id: string,
  distance: number,
  includeInOpenAll = true,
) => {
  const ref = useRef<Group>(null);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const safe = Number.isFinite(distance) ? distance : 0;
    const target = isOpen(id, includeInOpenAll) ? safe : 0;
    g.position.z = MathUtils.damp(g.position.z, target, 10, dt);
  });

  return ref;
};
