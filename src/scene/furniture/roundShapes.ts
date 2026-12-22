import {
  BufferAttribute,
  CatmullRomCurve3,
  CylinderGeometry,
  LatheGeometry,
  MathUtils,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import { mm } from "../../model/units";
import { softBox } from "./softBox";

/** Radius and height, mm. */
type ProfilePoint = [number, number];

const quarter = [0, 0.25, 0.5, 0.75, 1].map((t) => (t * Math.PI) / 2);

/**
 * Round slab with softened edges, standing on y = `bottom`. UVs are metres
 * across it, moved so that a decor does not repeat within it.
 */
export const disc = (
  radius: number,
  bottom: number,
  top: number,
  { under = 6, over = 3 }: { under?: number; over?: number } = {},
): BufferGeometry => {
  const profile: ProfilePoint[] = [
    [0, bottom],
    ...quarter.map((a): ProfilePoint => [radius - under + Math.sin(a) * under, bottom + under - Math.cos(a) * under]),
    ...quarter.map((a): ProfilePoint => [radius - over + Math.cos(a) * over, top - over + Math.sin(a) * over]),
    [0, top],
  ];
  const geometry = new LatheGeometry(profile.map(([r, y]) => new Vector2(mm(r), mm(y))), 96);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    // Down the edge the decor goes on outwards, otherwise it would smear there
    const edge = 1 + (mm(top) - position.getY(i)) / mm(radius);
    uv.setXY(i, position.getX(i) * edge + 0.9, position.getZ(i) * edge + 0.54);
  }
  return geometry;
};

/** Turned shape through the given points, from the floor up. */
export const turned = (points: ProfilePoint[]): BufferGeometry => {
  const curve = new CatmullRomCurve3(
    points.map(([r, y]) => new Vector3(mm(r), mm(y), 0)),
    false,
    "centripetal",
  );
  return new LatheGeometry(curve.getPoints(60).map(({ x, y }) => new Vector2(Math.max(x, 0), y)), 72);
};

/** Upright drum of half-round staves; the grain of a decor runs up them. */
export const ribbedDrum = (radius: number, bottom: number, top: number, ribs: number): BufferGeometry => {
  const steps = 8;
  const height = top - bottom;
  const geometry = new CylinderGeometry(mm(radius), mm(radius), mm(height), ribs * steps, 1, true);
  const { position, uv } = geometry.attributes;
  const rib = (Math.PI * radius) / ribs;
  for (let i = 0; i < position.count; i++) {
    const turn = uv.getX(i);
    const across = (turn * ribs) % 1;
    const r = radius - rib + rib * Math.sqrt(Math.max(0, 1 - (across * 2 - 1) ** 2));
    const a = turn * Math.PI * 2;
    position.setXYZ(i, mm(r) * Math.sin(a), position.getY(i) + mm(bottom + height / 2), mm(r) * Math.cos(a));
    uv.setXY(i, position.getY(i), mm(turn * Math.PI * 2 * radius));
  }
  geometry.computeVertexNormals();
  return geometry;
};

/**
 * Upholstered or wooden band bent around the back of a round seat. It faces
 * +z, and its top drops by `drop` towards both ends.
 */
export const bentBand = ({
  radius,
  degrees,
  bottom,
  top,
  thickness,
  round,
  drop = 0,
  lean = 0,
}: {
  /** To the middle of the band. */
  radius: number;
  degrees: number;
  bottom: number;
  top: number;
  thickness: number;
  round: number;
  drop?: number;
  /** How far the top is outside the bottom, mm. */
  lean?: number;
}): BufferGeometry => {
  const length = radius * MathUtils.degToRad(degrees);
  const geometry = softBox({
    at: [-length / 2, bottom, -thickness / 2],
    size: [length, top - bottom, thickness],
    radius: round,
  });
  const { position, normal } = geometry.attributes;
  const [r, half, y0, h] = [mm(radius), mm(length / 2), mm(bottom), mm(top - bottom)];
  const n = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const up = (y - y0) / h;
    const a = x / r;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const out = r - z + mm(lean) * up;
    position.setXYZ(i, out * s, y - mm(drop) * up * (x / half) ** 2, -out * c);
    n.fromBufferAttribute(normal as BufferAttribute, i);
    normal.setXYZ(i, n.x * c - n.z * s, n.y, n.x * s + n.z * c);
  }
  return geometry;
};
