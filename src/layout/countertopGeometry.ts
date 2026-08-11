export type Rect = { x: number; z: number; w: number; d: number };

/** Emit up to 4 rectangles covering `outer` minus an axis-aligned hole. */
export const rectAroundHole = (outer: Rect, hole: Rect | null): Rect[] => {
  if (!hole) return [outer];

  const hx0 = Math.max(outer.x, hole.x);
  const hz0 = Math.max(outer.z, hole.z);
  const hx1 = Math.min(outer.x + outer.w, hole.x + hole.w);
  const hz1 = Math.min(outer.z + outer.d, hole.z + hole.d);
  if (hx1 <= hx0 || hz1 <= hz0) return [outer];

  const parts: Rect[] = [];
  // Left
  if (hx0 > outer.x) {
    parts.push({ x: outer.x, z: outer.z, w: hx0 - outer.x, d: outer.d });
  }
  // Right
  if (hx1 < outer.x + outer.w) {
    parts.push({
      x: hx1,
      z: outer.z,
      w: outer.x + outer.w - hx1,
      d: outer.d,
    });
  }
  // Front (between left and right of hole)
  if (hz0 > outer.z) {
    parts.push({ x: hx0, z: outer.z, w: hx1 - hx0, d: hz0 - outer.z });
  }
  // Back
  if (hz1 < outer.z + outer.d) {
    parts.push({
      x: hx0,
      z: hz1,
      w: hx1 - hx0,
      d: outer.z + outer.d - hz1,
    });
  }
  return parts.filter((p) => p.w > 0.5 && p.d > 0.5);
};

/** Segment a 1D span around holes (for walls / backsplashes along a run). */
export const spanAroundHoles = (
  start: number,
  end: number,
  holes: Array<{ start: number; end: number }>,
): Array<{ start: number; end: number }> => {
  let spans = [{ start, end }];
  for (const hole of holes) {
    const next: Array<{ start: number; end: number }> = [];
    for (const span of spans) {
      const hs = Math.max(span.start, hole.start);
      const he = Math.min(span.end, hole.end);
      if (he <= hs) {
        next.push(span);
        continue;
      }
      if (hs > span.start) next.push({ start: span.start, end: hs });
      if (he < span.end) next.push({ start: he, end: span.end });
    }
    spans = next;
  }
  return spans.filter((s) => s.end - s.start > 1);
};
