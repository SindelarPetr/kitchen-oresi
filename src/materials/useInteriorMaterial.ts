import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { INTERIORS, type InteriorId } from "../catalog";

/** Flat melamine interior colour — carcass, shelves, drawers, backs. */
export const useInteriorMaterial = (id: InteriorId) => {
  const def = INTERIORS[id] ?? INTERIORS["interior-warm-gray"];
  return useMemo(
    () =>
      new MeshStandardMaterial({
        color: def.color,
        roughness: def.roughness,
        metalness: 0,
        // Keep flats from washing out to white under the environment map
        envMapIntensity: 0.18,
      }),
    [def.color, def.roughness],
  );
};
