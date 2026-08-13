import { useLayoutEffect, useMemo } from "react";
import {
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
  TextureLoader,
} from "three";
import { useLoader } from "@react-three/fiber";
import { ROOM } from "../data/room";
import { mm } from "../units";

/**
 * Solcora+ River Oak Po — 1220 × 228 mm planks.
 * The FRONTAL texture is a square seamless tile showing 13 plank widths,
 * so one texture repeat covers 13 × 228 mm = 2964 mm in both U and V.
 * ShapeGeometry writes world-metre UVs, so repeat = 1 / size_m.
 *
 * @see https://solcora.com/collection/river-oak/po-3/
 */
const PLANK_WIDTH_MM = 228;
const PLANKS_IN_TEXTURE = 13;
const TEXTURE_SIZE_M = mm(PLANK_WIDTH_MM * PLANKS_IN_TEXTURE); // 2.964 m

/** River Oak plank floor — shaped to the room footprint. */
export const Floor = () => {
  // Cache-bust after greige regrade of the albedo
  const map = useLoader(
    TextureLoader,
    `${import.meta.env.BASE_URL}textures/river-oak.jpg?v=greige1`,
  );

  useLayoutEffect(() => {
    map.colorSpace = SRGBColorSpace;
    map.wrapS = RepeatWrapping;
    map.wrapT = RepeatWrapping;
    // Planks run west–east (rotate 90° so grain follows room X / shape X)
    map.repeat.set(1 / TEXTURE_SIZE_M, 1 / TEXTURE_SIZE_M);
    map.rotation = Math.PI / 2;
    map.center.set(0.5, 0.5);
    map.anisotropy = 8;
    map.needsUpdate = true;
  }, [map]);

  const geometry = useMemo(() => {
    const shape = new Shape();
    const pts = ROOM.footprint;
    // Shape in XY; mesh Rx(-90°) maps local Y → -Z, so store -z as shape Y
    shape.moveTo(mm(pts[0][0]), mm(-pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(mm(pts[i][0]), mm(-pts[i][1]));
    }
    shape.closePath();
    return new ShapeGeometry(shape);
  }, []);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow={false}
      geometry={geometry}
    >
      <meshStandardMaterial
        map={map}
        // Multiply tint — slightly lighter greige so the room doesn't read too dark
        color="#bbb5ab"
        roughness={0.9}
        metalness={0}
        envMapIntensity={0.25}
      />
    </mesh>
  );
};
