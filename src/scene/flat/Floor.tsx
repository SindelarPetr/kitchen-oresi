import { useLayoutEffect, useMemo } from "react";
import {
  RepeatWrapping,
  SRGBColorSpace,
  Shape,
  ShapeGeometry,
  TextureLoader,
} from "three";
import { useLoader } from "@react-three/fiber";
import { ROOM } from "../../model/room";
import { openingFootprint } from "../../model/walls";
import { mm } from "../../model/units";
import { floorTileMap } from "../fixtures/textures";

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

/** Every room, plus the strips of floor inside the hinged doorways. */
const FLOOR_AREAS = [
  ...ROOM.rooms.map(({ id, footprint }) => ({ id, footprint })),
  ...ROOM.openings
    .filter((o) => o.kind === "door" && !o.glazed)
    .map((o) => ({ id: o.id, footprint: openingFootprint(o) })),
];

/** Room with large stone-look tiles instead of planks. */
const TILED_ROOM = "bathroom";

/** River Oak planks, tiles in the bathroom — shaped to the room footprint. */
export const Floor = () => {
  const map = useLoader(
    TextureLoader,
    `${import.meta.env.BASE_URL}textures/river-oak.jpg?v=decor`,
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

  const geometries = useMemo(
    () =>
      FLOOR_AREAS.map((area) => {
        const shape = new Shape();
        const pts = area.footprint;
        // Shape in XY; mesh Rx(-90°) maps local Y → -Z, so store -z as shape Y
        shape.moveTo(mm(pts[0][0]), mm(-pts[0][1]));
        for (let i = 1; i < pts.length; i++) {
          shape.lineTo(mm(pts[i][0]), mm(-pts[i][1]));
        }
        shape.closePath();
        return new ShapeGeometry(shape);
      }),
    [],
  );

  return (
    <group>
      {geometries.map((geometry, i) => (
        <mesh
          key={FLOOR_AREAS[i].id}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
          geometry={geometry}
        >
          {FLOOR_AREAS[i].id === TILED_ROOM ? (
            <meshStandardMaterial
              map={floorTileMap()}
              roughness={0.6}
              envMapIntensity={0.4}
            />
          ) : (
            <meshStandardMaterial
              map={map}
              // The decor scan is yellower than the laid floor in the photos
              color="#f1f4ff"
              roughness={0.58}
              metalness={0}
              envMapIntensity={0.7}
            />
          )}
        </mesh>
      ))}
    </group>
  );
};
