import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import {
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { assetUrl } from "../../assetUrl";

/** The agreed finishes. Shared, because nothing in the kitchen changes them. */
export const FRONT = new MeshPhysicalMaterial({
  color: "#f3f3f1",
  roughness: 0.62,
  envMapIntensity: 0.55,
  sheen: 0.2,
  sheenRoughness: 0.85,
  sheenColor: "#ffffff",
});
export const CARCASS = new MeshStandardMaterial({ color: "#eceded", roughness: 0.75, envMapIntensity: 0.45 });
export const INTERIOR = new MeshStandardMaterial({ color: "#b9bbbe", roughness: 0.82, envMapIntensity: 0.4 });
/** Black core at the worktop's edge. */
export const BLACK_EDGE = new MeshStandardMaterial({ color: "#131415", roughness: 0.5, envMapIntensity: 0.6 });
export const STEEL = new MeshPhysicalMaterial({
  color: "#c3c7cb",
  metalness: 0.92,
  roughness: 0.3,
  envMapIntensity: 1.1,
});
export const CHROME = new MeshPhysicalMaterial({
  color: "#d0d4d8",
  metalness: 0.98,
  roughness: 0.12,
  envMapIntensity: 1.25,
});
export const BLACK_GLASS = new MeshPhysicalMaterial({
  color: "#0b0b0d",
  metalness: 0.15,
  roughness: 0.08,
  clearcoat: 0.9,
  clearcoatRoughness: 0.1,
  envMapIntensity: 0.6,
});
/** Duller than real glass: the LED strip right above it would turn it white. */
export const HOB_GLASS = new MeshPhysicalMaterial({
  color: "#0b0b0d",
  roughness: 0.2,
  specularIntensity: 0.3,
  envMapIntensity: 0.5,
});
export const DARK_METAL = new MeshStandardMaterial({ color: "#24272b", metalness: 0.5, roughness: 0.5 });

/** Real size of one tile of the decor texture, metres. */
const DECOR_TILE = 2;

/**
 * Warm grey concrete for the worktop and splash, made to look like Egger F638
 * Chromix silver (`docs/materials/`). `MappedBox` gives it metre UVs.
 */
export const useChromix = () => {
  const map = useLoader(TextureLoader, assetUrl("/textures/kitchen/worktop-chromix.webp"));
  return useMemo(() => {
    map.colorSpace = SRGBColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(1 / DECOR_TILE, 1 / DECOR_TILE);
    map.anisotropy = 8;
    map.needsUpdate = true;
    return new MeshPhysicalMaterial({
      map,
      roughness: 0.62,
      clearcoat: 0.06,
      clearcoatRoughness: 0.6,
      envMapIntensity: 0.6,
    });
  }, [map]);
};
