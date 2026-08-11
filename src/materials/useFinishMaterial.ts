import { useEffect, useMemo } from "react";
import {
  MeshPhysicalMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { useLoader } from "@react-three/fiber";
import { assetUrl } from "../assetUrl";
import { FINISHES, type FinishId } from "../catalog";

const FALLBACK_MAP = assetUrl("/textures/oresi/cabinets/dc-magiq-arctic.png");

/** Gloss doors mirror the room; supermatte ones only pick up a soft wash. */
const envIntensity = (clearcoat: number) => (clearcoat > 0 ? 1.15 : 0.55);

/** Solid fallback (non-Suspense). */
export const getFinishMaterial = (id: FinishId): MeshPhysicalMaterial => {
  const finish = FINISHES[id];
  const clearcoat = finish?.clearcoat ?? 0;
  return new MeshPhysicalMaterial({
    color: finish?.color ?? "#f5f5f5",
    roughness: finish?.roughness ?? 0.5,
    metalness: 0.02,
    clearcoat,
    clearcoatRoughness: finish?.clearcoatRoughness ?? 1,
    envMapIntensity: envIntensity(clearcoat),
  });
};

/** Textured cabinet finish — wrap parent in <Suspense>. */
export const useFinishMaterial = (id: FinishId) => {
  const finish = FINISHES[id] ?? FINISHES["dc-magiq-arctic"];
  const map = useLoader(
    TextureLoader,
    finish.map ? assetUrl(finish.map) : FALLBACK_MAP,
  );

  const material = useMemo(() => {
    map.colorSpace = SRGBColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(1, 1);
    map.anisotropy = 8;
    map.needsUpdate = true;
    const matte = finish.clearcoat === 0;
    // Decors without a map are plain lacquers — render them from colour
    return new MeshPhysicalMaterial({
      color: finish.map ? "#ffffff" : finish.color,
      map: finish.map ? map : null,
      roughness: finish.roughness,
      metalness: 0.02,
      clearcoat: finish.clearcoat,
      clearcoatRoughness: finish.clearcoatRoughness,
      envMapIntensity: envIntensity(finish.clearcoat),
      // Supermatte lacquer has a faint velvety falloff at grazing angles
      sheen: matte ? 0.25 : 0,
      sheenRoughness: 0.85,
      sheenColor: "#ffffff",
    });
  }, [finish, map]);

  useEffect(() => () => material.dispose(), [material]);

  return material;
};
