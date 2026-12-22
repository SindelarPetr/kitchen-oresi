import { BufferGeometry, Float32BufferAttribute, MathUtils, Vector3 } from "three";

/** Cross-section of a body part: height, half width, front and back (z). */
export type Ring = [y: number, half: number, front: number, back: number];

/** Soft swelling of the surface, such as a chest muscle; mirrored to both sides. */
export type Bulge = {
  at: [x: number, y: number];
  size: [x: number, y: number];
  out: number;
  side: "front" | "back";
};

type SkinOptions = {
  /** 2 is an ellipse, more is squarer. */
  square?: number;
  bulges?: Bulge[];
  /** Depth of the vertical strands in hair. */
  strands?: number;
};

const AROUND = 40;
const STEPS = 6;

/** Smooth run of rings through the given ones, `STEPS` per gap. */
const smooth = (rings: Ring[]): Ring[] => {
  const gaps = rings.slice(1).map((r, i) => Math.hypot(...r.map((v, k) => v - rings[i][k])));
  const slope = (i: number, k: number) => (rings[i + 1][k] - rings[i][k]) / gaps[i];
  const tangent = (i: number, k: number) => {
    if (i === 0) return slope(0, k);
    if (i === rings.length - 1) return slope(i - 1, k);
    return (slope(i - 1, k) * gaps[i] + slope(i, k) * gaps[i - 1]) / (gaps[i - 1] + gaps[i]);
  };
  const out: Ring[] = [];
  for (let i = 0; i < gaps.length; i++) {
    for (let s = 0; s < STEPS; s++) {
      const t = s / STEPS;
      const [t2, t3] = [t * t, t * t * t];
      out.push(
        rings[i].map(
          (v, k) =>
            v * (2 * t3 - 3 * t2 + 1) +
            tangent(i, k) * gaps[i] * (t3 - 2 * t2 + t) +
            rings[i + 1][k] * (3 * t2 - 2 * t3) +
            tangent(i + 1, k) * gaps[i] * (t3 - t2),
        ) as Ring,
      );
    }
  }
  return [...out, rings[rings.length - 1]];
};

const power = (v: number, exponent: number) => Math.sign(v) * Math.abs(v) ** exponent;

/** Point on a ring; angle 0 is the front, a quarter turn is +x. */
const onRing = ([y, half, front, back]: Ring, angle: number, square = 2) =>
  new Vector3(
    half * power(Math.sin(angle), 2 / square),
    y,
    (front + back) / 2 + ((front - back) / 2) * power(Math.cos(angle), 2 / square),
  );

/** Closed strip of quads over rows of `AROUND` points, listed from the bottom up. */
const surface = (rows: Vector3[][]): BufferGeometry => {
  const index: number[] = [];
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < AROUND; i++) {
      const a = j * AROUND + i;
      const b = j * AROUND + ((i + 1) % AROUND);
      index.push(a, b, a + AROUND, b, b + AROUND, a + AROUND);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(rows.flatMap((row) => row.flatMap((p) => p.toArray())), 3),
  );
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};

const angles = Array.from({ length: AROUND }, (_, i) => (i / AROUND) * Math.PI * 2);

/** Ends this narrow are drawn together; wider ones are hidden inside the next part. */
const TIP = 0.01;

const closed = (rings: Ring[]): Ring[] => {
  const tip = ([y, half, front, back]: Ring): Ring[] => {
    const middle = (front + back) / 2;
    return half < TIP ? [[y, 0, middle, middle]] : [];
  };
  return [...tip(rings[0]), ...rings, ...tip(rings[rings.length - 1])];
};

/** Skin over the rings, which run from the bottom up. */
export const skin = (
  rings: Ring[],
  { square = 2, bulges = [], strands = 0 }: SkinOptions = {},
): BufferGeometry =>
  surface(
    closed(smooth(rings)).map((ring) =>
      angles.map((angle) => {
        const p = onRing(ring, angle, square);
        const { x, y } = p;
        for (const { at, size, out, side } of bulges) {
          const sign = side === "front" ? 1 : -1;
          const facing = MathUtils.clamp(Math.cos(angle) * sign * 2, 0, 1);
          const near = ((Math.abs(x) - at[0]) / size[0]) ** 2 + ((y - at[1]) / size[1]) ** 2;
          p.z += sign * out * facing * Math.exp(-near);
        }
        if (strands > 0) {
          const k = 1 + (strands * Math.cos(angle * 10)) / Math.max(ring[1], 0.02);
          p.x *= k;
        }
        return p;
      }),
    ),
  );

const ringAt = (rings: Ring[], y: number): Ring => {
  const above = rings.findIndex((r) => r[0] >= y);
  if (above === -1) return rings[rings.length - 1];
  if (above === 0) return rings[0];
  const [a, b] = [rings[above - 1], rings[above]];
  const t = (y - a[0]) / (b[0] - a[0] || 1);
  return a.map((v, k) => MathUtils.lerp(v, b[k], t)) as Ring;
};

/** How far forward the surface is at [x, y]; places the parts of a face. */
export const frontAt = (rings: Ring[], x: number, y: number): number => {
  const [, half, front, back] = ringAt(smooth(rings), y);
  return (front + back) / 2 + ((front - back) / 2) * Math.sqrt(Math.max(0, 1 - (x / half) ** 2));
};

/** Hair lying on the skull down to `hairline(back)`; `back` is 0 at the forehead, 1 at the nape. */
export const hairCap = (
  skull: Ring[],
  thickness: number,
  hairline: (back: number) => number,
): BufferGeometry => {
  const DOWN = 16;
  const rings = smooth(skull);
  const top = skull[skull.length - 1][0];
  const middle = new Vector3(0, 0.005, 0);
  const rows = Array.from({ length: DOWN + 2 }, (_, j) =>
    angles.map((angle) => {
      // Rows are denser near the crown, where the skull is flattest
      const share = Math.min(1, j / DOWN) ** 1.6;
      const y = MathUtils.lerp(top, hairline((1 - Math.cos(angle)) / 2), share);
      const p = onRing(ringAt(rings, y), angle);
      // The last row tucks in under the skin and closes the edge
      const lift = j > DOWN ? -0.004 : thickness * (1 + 0.5 * (1 - share));
      return p.addScaledVector(p.clone().sub(middle).normalize(), lift);
    }),
  );
  return surface(rows.reverse());
};
