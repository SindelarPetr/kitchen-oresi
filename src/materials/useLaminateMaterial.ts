import { useMemo } from "react";
import {
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { useLoader } from "@react-three/fiber";
import { assetUrl } from "../assetUrl";
import {
  BACKSPLASHES,
  COUNTERTOPS,
  type BacksplashId,
  type CountertopId,
} from "../catalog";

/** Compact-laminate worktop / splash material with Oresi decor map. */
export const useLaminateMaterial = (
  id: CountertopId | BacksplashId,
  opts?: { repeatX?: number; repeatY?: number },
) => {
  const def = COUNTERTOPS[id as CountertopId] ?? BACKSPLASHES[id as BacksplashId];
  const mapUrl = def?.map ? assetUrl(def.map) : undefined;
  const map = useLoader(
    TextureLoader,
    mapUrl ?? assetUrl("/textures/oresi/countertops/cl-chromix-stribrny.png"),
  );
  const rx = opts?.repeatX ?? 2.2;
  const ry = opts?.repeatY ?? 1.4;

  return useMemo(() => {
    if (mapUrl) {
      map.colorSpace = SRGBColorSpace;
      map.wrapS = map.wrapT = RepeatWrapping;
      map.repeat.set(rx, ry);
      map.anisotropy = 8;
      map.needsUpdate = true;
    }
    return new MeshStandardMaterial({
      color: "#ffffff",
      map: mapUrl ? map : null,
      roughness: def?.roughness ?? 0.4,
      metalness: def?.metalness ?? 0.02,
      envMapIntensity: 0.5,
    });
  }, [def, map, mapUrl, rx, ry]);
};
