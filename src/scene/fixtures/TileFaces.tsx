import { useMemo } from "react";
import { PlaneGeometry } from "three";
import { CUT_ROW, TILE_FACES, type TileFace } from "../../model/fixtures";
import type { WallId } from "../../model/types";
import { mm } from "../../model/units";
import { TILE_REPEAT_M, wallTileMap } from "./textures";

/** Keeps the tiles clear of the wall surface behind them (mm). */
const LIFT = 3;

const Face = ({ face, wallTop }: { face: TileFace; wallTop: number }) => {
  const { from, to, bottom } = face;
  const top = Math.min(face.top, wallTop);
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const outward: [number, number] = [-dz / length, dx / length];

  const geometry = useMemo(() => {
    const width = mm(length);
    const height = Math.max(mm(top - bottom), 0.001);
    const g = new PlaneGeometry(width, height);
    // Texture in metres from the first corner and the lowest joint, so rows line up
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        (uv.getX(i) * width) / TILE_REPEAT_M,
        (mm(bottom - CUT_ROW) + uv.getY(i) * height) / TILE_REPEAT_M,
      );
    }
    return g;
  }, [length, bottom, top]);

  if (top <= bottom) return null;
  return (
    <mesh
      geometry={geometry}
      position={[
        mm((from[0] + to[0]) / 2 + outward[0] * LIFT),
        mm((bottom + top) / 2),
        mm((from[1] + to[1]) / 2 + outward[1] * LIFT),
      ]}
      rotation={[0, Math.atan2(outward[0], outward[1]), 0]}
    >
      <meshStandardMaterial map={wallTileMap()} roughness={0.5} />
    </mesh>
  );
};

/** Bathroom tiles that belong to one wall. */
export const TileFaces = ({ wall, wallTop }: { wall: WallId; wallTop: number }) =>
  TILE_FACES.filter((f) => f.wall === wall).map((f) => (
    <Face key={f.id} face={f} wallTop={wallTop} />
  ));
