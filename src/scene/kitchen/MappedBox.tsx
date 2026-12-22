import { useEffect, useMemo } from "react";
import { BoxGeometry, type Material } from "three";

/** Box with UVs in metres, so a decor keeps its scale on every piece. */
const metreBox = (w: number, h: number, d: number, u0: number, v0: number) => {
  const geometry = new BoxGeometry(w, h, d);
  const uv = geometry.attributes.uv;
  // Face order: +x −x +y −y +z −z, four vertices each
  const spans: Array<[number, number]> = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  spans.forEach(([su, sv], face) => {
    for (let i = face * 4; i < face * 4 + 4; i++) {
      uv.setXY(i, u0 + uv.getX(i) * su, v0 + uv.getY(i) * sv);
    }
  });
  return geometry;
};

/** Mesh box; `material` may be one material or six, in the face order above. */
export const MappedBox = ({
  size: [w, h, d],
  decorAt: [u0, v0],
  material,
}: {
  size: [number, number, number];
  /** Where the decor starts, metres. */
  decorAt: [number, number];
  material: Material | Material[];
}) => {
  const geometry = useMemo(() => metreBox(w, h, d, u0, v0), [w, h, d, u0, v0]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} />;
};
