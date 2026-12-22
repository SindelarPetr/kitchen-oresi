import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import {
  CanvasTexture,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from "three";
import { assetUrl } from "../../assetUrl";
import { DESK } from "../../model/furniture";
import { mm } from "../../model/units";

export const WHITE_STEEL = new MeshStandardMaterial({
  color: "#f1f2f2",
  roughness: 0.45,
  metalness: 0.1,
  envMapIntensity: 0.7,
});
export const WHITE_LACQUER = new MeshPhysicalMaterial({
  color: "#f3f2ef",
  roughness: 0.3,
  clearcoat: 0.4,
  clearcoatRoughness: 0.25,
  envMapIntensity: 0.7,
});
export const SILVER = new MeshStandardMaterial({
  color: "#c9ccd0",
  roughness: 0.38,
  metalness: 0.65,
  envMapIntensity: 0.9,
});
export const BLACK_PLASTIC = new MeshStandardMaterial({
  color: "#1b1c1f",
  roughness: 0.55,
  envMapIntensity: 0.7,
});
export const GRAPHITE = new MeshStandardMaterial({
  color: "#2b2d31",
  roughness: 0.5,
  metalness: 0.15,
  envMapIntensity: 0.8,
});
export const BIRCH = new MeshStandardMaterial({
  color: "#ead3b5",
  roughness: 0.6,
  envMapIntensity: 0.6,
});
export const LEATHER = new MeshStandardMaterial({
  color: "#a9825a",
  roughness: 0.7,
  envMapIntensity: 0.5,
});
export const CHAIR_FABRIC = new MeshPhysicalMaterial({
  color: "#17181b",
  roughness: 0.95,
  sheen: 0.35,
  sheenRoughness: 0.6,
  sheenColor: "#5b606a",
  envMapIntensity: 0.5,
});

/** Real size of one repeat of the weave, metres. */
const WEAVE_TILE = 0.16;

/** Fine uneven weave in greys, used for both colour and relief. */
const weave = () => {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const image = ctx.createImageData(size, size);
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const over = ((x >> 1) + (y >> 1)) % 2 === 0 ? 5 : -5;
        const tone = 236 + over + (rand() - 0.5) * 24;
        image.data.set([tone, tone, tone, 255], (y * size + x) * 4);
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(1 / WEAVE_TILE, 1 / WEAVE_TILE);
  map.anisotropy = 8;
  return map;
};

/** Woven fabric of one colour, made on first use. */
const fabric = (color: string, sheenColor: string) => {
  let material: MeshPhysicalMaterial | undefined;
  return () => {
    if (!material) {
      const map = weave();
      material = new MeshPhysicalMaterial({
        color,
        map,
        bumpMap: map,
        bumpScale: 0.2,
        roughness: 0.96,
        sheen: 0.4,
        sheenRoughness: 0.7,
        sheenColor,
        envMapIntensity: 0.55,
      });
    }
    return material;
  };
};

/** The warm taupe of the sofa in the photo. */
export const getSofaFabric = fabric("#b19e8f", "#d9cdbf");
/** The cushions on the bed's headboard. */
export const getCushionFabric = fabric("#d6c6ba", "#eee2d8");
export const getCharcoalFabric = fabric("#5a5753", "#8d8882");
export const getLinen = fabric("#f4f2ee", "#ffffff");
/** Weather-proof weave of the egg chair. */
export const WICKER = new MeshStandardMaterial({
  color: "#c6b79f",
  roughness: 0.8,
  envMapIntensity: 0.5,
});
/** Seats on the loggia. */
export const getSandFabric = fabric("#ddd3c3", "#efe8dc");
/** The loose cushion there: a neutral charcoal. A cooler one turns navy in the sun. */
export const getAnthraciteFabric = fabric("#55524e", "#8a8681");
/** Height of board in the decor picture, for a board as long as the desk. */
const OAK_ACROSS = (mm(DESK.width) * 648) / 1080;

/** Egger H1145, the maker's own picture of the decor from the desk's shop page. */
export const useDeskOak = () => {
  const map = useLoader(TextureLoader, assetUrl("/textures/furniture/desk-oak-h1145.jpg"));
  return useMemo(() => {
    map.colorSpace = SRGBColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(1 / mm(DESK.width), 1 / OAK_ACROSS);
    map.anisotropy = 8;
    map.needsUpdate = true;
    return new MeshStandardMaterial({ map, roughness: 0.6, envMapIntensity: 0.6 });
  }, [map]);
};
