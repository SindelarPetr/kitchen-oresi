import { useEffect, useMemo } from "react";
import {
  MeshPhysicalMaterial,
  MirroredRepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
} from "three";
import { useLoader } from "@react-three/fiber";
import { assetUrl } from "../assetUrl";
import {
  BACKSPLASHES,
  COUNTERTOPS,
  type BacksplashId,
  type CountertopId,
} from "../catalog";
import { mapsFromAlbedo } from "./mapsFromAlbedo";

/** IKEA CPL "gloss 6" is a satin coat; high-gloss and oiled veneer sit on either side. */
const laminateCoat = (roughness: number, metalness: number) => {
  if (metalness > 0.2) {
    return { clearcoat: 0.2, clearcoatRoughness: 0.35, env: 1.05 };
  }
  if (roughness <= 0.15) {
    return { clearcoat: 0.92, clearcoatRoughness: 0.06, env: 1.2 };
  }
  if (roughness <= 0.4) {
    return { clearcoat: 0.5, clearcoatRoughness: 0.18, env: 0.95 };
  }
  return { clearcoat: 0.18, clearcoatRoughness: 0.42, env: 0.8 };
};

/** Worktop / splash — albedo plus derived normal / roughness, world-space UVs. */
export const useLaminateMaterial = (id: CountertopId | BacksplashId) => {
  const def = COUNTERTOPS[id as CountertopId] ?? BACKSPLASHES[id as BacksplashId];
  const mapUrl = def?.map ? assetUrl(def.map) : undefined;
  const map = useLoader(
    TextureLoader,
    mapUrl ?? assetUrl("/textures/oresi/countertops/cl-chromix-stribrny.png"),
  );

  const material = useMemo(() => {
    const tex = mapUrl ? map.clone() : null;
    if (tex) {
      tex.colorSpace = SRGBColorSpace;
      tex.wrapS = tex.wrapT = MirroredRepeatWrapping;
      tex.repeat.set(1, 1);
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    }
    const roughness = def?.roughness ?? 0.4;
    const metalness = def?.metalness ?? 0.02;
    const coat = laminateCoat(roughness, metalness);
    const derived = tex ? mapsFromAlbedo(tex, { roughness }) : null;
    const bump = roughness >= 0.45 ? 0.7 : 0.4;

    return new MeshPhysicalMaterial({
      color: mapUrl ? "#ffffff" : (def?.color ?? "#ffffff"),
      map: tex,
      roughnessMap: derived?.roughnessMap ?? null,
      roughness: derived ? 1 : roughness,
      metalness,
      normalMap: derived?.normalMap ?? null,
      normalScale: new Vector2(bump, bump),
      clearcoat: coat.clearcoat,
      clearcoatRoughness: coat.clearcoatRoughness,
      envMapIntensity: coat.env,
    });
  }, [def, map, mapUrl]);

  useEffect(
    () => () => {
      material.map?.dispose();
      material.normalMap?.dispose();
      material.roughnessMap?.dispose();
      material.dispose();
    },
    [material],
  );

  return material;
};
