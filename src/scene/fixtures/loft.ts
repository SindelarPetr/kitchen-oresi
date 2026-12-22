import { BufferGeometry, Float32BufferAttribute } from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mm } from "../../model/units";

/** Closed outline [x, z] mm, seen from above. */
type Outline = Array<[number, number]>;
/** Cross-section of a body at height `y` (mm). */
export type Level = { y: number; outline: Outline };

const ARC_STEPS = 8;

/** Rounded rectangle, `width` centred on x = 0 and running z0 → z1. */
export const roundedRect = (
  width: number,
  z0: number,
  z1: number,
  radius: number,
): Outline => {
  const corners: Array<[number, number, number]> = [
    [width / 2 - radius, z1 - radius, 0],
    [-width / 2 + radius, z1 - radius, 90],
    [-width / 2 + radius, z0 + radius, 180],
    [width / 2 - radius, z0 + radius, 270],
  ];
  return corners.flatMap(([cx, cz, start]) =>
    Array.from({ length: ARC_STEPS + 1 }, (_, i): [number, number] => {
      const a = ((start + (90 * i) / ARC_STEPS) * Math.PI) / 180;
      return [cx + Math.cos(a) * radius, cz + Math.sin(a) * radius];
    }),
  );
};

/** Flat back on the wall (z = 0) with a rounded front, like a WC seat. */
export const dShape = (width: number, depth: number): Outline => {
  const straight = depth * 0.45;
  const steps = ARC_STEPS * 4;
  const front = Array.from({ length: steps + 1 }, (_, i): [number, number] => {
    const a = (Math.PI * i) / steps;
    return [
      (Math.cos(a) * width) / 2,
      straight + Math.sin(a) * (depth - straight),
    ];
  });
  return [[width / 2, 0], ...front, [-width / 2, 0]];
};

/** Skin through the levels (same point count each), closed at both ends. */
export const loft = (levels: Level[]): BufferGeometry => {
  const n = levels[0].outline.length;
  const positions = levels.flatMap(({ y, outline }) =>
    outline.flatMap(([x, z]) => [mm(x), mm(y), mm(z)]),
  );
  const index: number[] = [];
  for (let l = 0; l < levels.length - 1; l++) {
    for (let i = 0; i < n; i++) {
      const a = l * n + i;
      const b = l * n + ((i + 1) % n);
      index.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const last = (levels.length - 1) * n;
  for (let i = 1; i < n - 1; i++) {
    index.push(0, i, i + 1);
    index.push(last, last + i + 1, last + i);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  return toCreasedNormals(geometry, Math.PI / 5);
};
