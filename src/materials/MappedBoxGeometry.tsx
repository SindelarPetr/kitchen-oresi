import { useEffect, useMemo } from "react";
import { BoxGeometry } from "three";

/**
 * Real-world size of one albedo tile.
 * Matches the 600 mm splash height so a backsplash is one tile tall, not a
 * couple of giant product photos stamped across the wall.
 */
export const DECOR_TILE_M = 0.6;

/** BoxGeometry UVs scaled by physical size so shared materials tile correctly. */
export const mappedBoxGeometry = (
  w: number,
  h: number,
  d: number,
  tileM = DECOR_TILE_M,
) => {
  const geo = new BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const rx = Math.max(w / tileM, 0.02);
  const ry = Math.max(h / tileM, 0.02);
  const rz = Math.max(d / tileM, 0.02);
  // BoxGeometry face order: +x −x +y −y +z −z (4 verts each, UVs 0–1).
  const spans: [number, number][] = [
    [rz, ry],
    [rz, ry],
    [rx, rz],
    [rx, rz],
    [rx, ry],
    [rx, ry],
  ];
  let i = 0;
  for (const [su, sv] of spans) {
    for (let v = 0; v < 4; v++, i++) {
      uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    }
  }
  uv.needsUpdate = true;
  return geo;
};

/** Drop-in replacement for `<boxGeometry args={[w,h,d]} />` on mapped decors. */
export const MappedBoxGeometry = ({
  args,
}: {
  args: [width: number, height: number, depth: number];
}) => {
  const [w, h, d] = args;
  const geom = useMemo(() => mappedBoxGeometry(w, h, d), [w, h, d]);
  useEffect(() => () => geom.dispose(), [geom]);
  return <primitive object={geom} attach="geometry" />;
};
