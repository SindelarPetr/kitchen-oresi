import { useMemo } from "react";
import { CylinderGeometry, Quaternion, Vector3, type Material } from "three";
import { mm } from "../../model/units";

type Point = [number, number, number];

const UP = new Vector3(0, 1, 0);

/** UVs are metres, with the grain of a wood decor along the bar. */
const bar = (r: number, r2: number, length: number) => {
  const geometry = new CylinderGeometry(mm(r2), mm(r), mm(length), 20);
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getY(i) * mm(length), uv.getX(i) * mm(2 * Math.PI * r));
  }
  return geometry;
};

/** Round bar between two points in mm; `flat` squeezes it along its own z. */
export const Rod = ({
  from,
  to,
  r,
  r2 = r,
  flat = 1,
  material,
}: {
  from: Point;
  to: Point;
  /** Radius at `from`, mm. */
  r: number;
  /** Radius at `to`, mm. */
  r2?: number;
  flat?: number;
  material: Material;
}) => {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const turn = new Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize());
  const middle = a.clone().add(b).multiplyScalar(0.0005);
  const length = a.distanceTo(b);
  const geometry = useMemo(() => bar(r, r2, length), [r, r2, length]);
  return (
    <mesh
      geometry={geometry}
      position={middle}
      quaternion={turn}
      scale={[1, 1, flat]}
      material={material}
    />
  );
};
