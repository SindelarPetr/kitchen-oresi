import { BoxGeometry, BufferAttribute, MathUtils, Vector3, type BufferGeometry } from "three";
import { mm } from "../../model/units";

type Puff = {
  /** Side that is stuffed: the front (+z) or the top (+y). */
  side: "front" | "top";
  /** How far its middle stands out, mm. */
  height: number;
  /** Buttons pulled into the stuffing, as fractions across and along the side. */
  tufts?: Array<[number, number]>;
  /** Stitched seams, as fractions across the side. */
  across?: number[];
  /** Stitched seams, as fractions along the side. */
  along?: number[];
};

type SoftBox = {
  /** Lowest corner, mm. */
  at: [number, number, number];
  size: [number, number, number];
  radius: number;
  puff?: Puff;
  /** How far the top of the front leans back, mm. */
  lean?: number;
};

const SEAM_WIDTH = 9;
const SEAM_DEPTH = 7;
const TUFT_WIDTH = 55;
const TUFT_DEPTH = 26;

/** Grid lines along one edge: close together where the shape bends. */
const gridLines = (size: number, radius: number, seams: number[]): number[] => {
  const bend = [0, 0.12, 0.35, 0.65, 1].map((t) => t * radius);
  const inner = size - radius * 2;
  const count = Math.max(1, Math.ceil(inner / 40));
  const lines = [
    ...bend,
    ...bend.map((v) => size - v),
    ...Array.from({ length: count - 1 }, (_, i) => radius + (inner * (i + 1)) / count),
    ...seams.flatMap((s) => [-18, -9, 0, 9, 18].map((o) => s * size + o)),
  ].sort((a, b) => a - b);
  return lines.filter((v, i) => i === 0 || v - lines[i - 1] > 0.5);
};

const bell = (distance: number, width: number) => Math.exp(-((distance / width) ** 2));

/** Averages normals over vertices that share a place, so edges stay soft. */
const smoothNormals = (geometry: BufferGeometry) => {
  geometry.computeVertexNormals();
  const { position, normal } = geometry.attributes;
  const sums = new Map<string, Vector3>();
  const keys = Array.from({ length: position.count }, (_, i) =>
    [position.getX(i), position.getY(i), position.getZ(i)].map((v) => v.toFixed(5)).join(),
  );
  const n = new Vector3();
  keys.forEach((key, i) => {
    n.fromBufferAttribute(normal, i);
    const sum = sums.get(key);
    if (sum) sum.add(n);
    else sums.set(key, n.clone());
  });
  for (const sum of sums.values()) sum.normalize();
  keys.forEach((key, i) => {
    const { x, y, z } = sums.get(key)!;
    normal.setXYZ(i, x, y, z);
  });
};

/** Upholstered block with rounded edges, UVs in metres. */
export const softBox = ({ at, size, radius, puff, lean = 0 }: SoftBox): BufferGeometry => {
  const [w, h, d] = size;
  const r = Math.min(radius, w / 2, h / 2, d / 2);
  const front = puff?.side === "front";
  const across = [...(puff?.across ?? []), ...(puff?.tufts ?? []).map(([u]) => u)];
  const along = [...(puff?.along ?? []), ...(puff?.tufts ?? []).map(([, v]) => v)];
  const lines = [
    gridLines(w, r, across),
    gridLines(h, r, front ? along : []),
    gridLines(d, r, front ? [] : along),
  ];
  const geometry = new BoxGeometry(
    1,
    1,
    1,
    lines[0].length - 1,
    lines[1].length - 1,
    lines[2].length - 1,
  );
  const { position, uv } = geometry.attributes;
  const faceOf = new Uint8Array(position.count);
  geometry.groups.forEach(({ start, count, materialIndex = 0 }) => {
    for (let i = start; i < start + count; i++) faceOf[geometry.index!.getX(i)] = materialIndex;
  });

  const p = new Vector3();
  const core = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)].map((v, axis) => {
      const line = lines[axis];
      return line[Math.round((v + 0.5) * (line.length - 1))];
    });
    p.set(x, y, z);
    core.set(
      MathUtils.clamp(x, r, w - r),
      MathUtils.clamp(y, r, h - r),
      MathUtils.clamp(z, r, d - r),
    );
    p.sub(core).setLength(r).add(core);

    if (puff) {
      const depth = front ? p.z / d : p.y / h;
      const length = front ? h : d;
      const a = p.x;
      const b = front ? p.y : p.z;
      // Only the stuffed side moves, the back stays flat
      const weight = MathUtils.smoothstep(depth, 0.45, 1);
      const u = (a / w) * 2 - 1;
      const v = (b / length) * 2 - 1;
      let out = puff.height * (1 - u ** 4) * (1 - v ** 4);
      for (const s of puff.across ?? []) out -= SEAM_DEPTH * bell(a - s * w, SEAM_WIDTH);
      for (const s of puff.along ?? []) out -= SEAM_DEPTH * bell(b - s * length, SEAM_WIDTH);
      for (const [tu, tv] of puff.tufts ?? []) {
        out -= TUFT_DEPTH * bell(Math.hypot(a - tu * w, b - tv * length), TUFT_WIDTH);
      }
      if (front) p.z += out * weight;
      else p.y += out * weight;
    }
    if (lean) p.z -= lean * (p.y / h) * (p.z / d);

    const [wx, wy, wz] = [mm(p.x + at[0]), mm(p.y + at[1]), mm(p.z + at[2])];
    position.setXYZ(i, wx, wy, wz);
    const face = faceOf[i];
    if (face < 2) uv.setXY(i, wz, wy);
    else if (face < 4) uv.setXY(i, wx, wz);
    else uv.setXY(i, wx, wy);
  }
  geometry.clearGroups();
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(position.count * 3), 3));
  smoothNormals(geometry);
  return geometry;
};
