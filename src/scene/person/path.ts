import { ROOM } from "../../model/room";
import { mm } from "../../model/units";
import { canStand, isFurnished } from "./collision";

/** Point on the floor [x, z] in metres. */
export type FloorPoint = [number, number];

/** Grid pitch (m); the narrowest passage is about 0.25 m of free centre line. */
const CELL = 0.1;
/** A click this far (m) from any reachable floor is ignored. */
const SNAP = 0.7;

const X0 = mm(ROOM.bounds.minX);
const Z0 = mm(ROOM.bounds.minZ);
const COLS = Math.ceil((mm(ROOM.bounds.maxX) - X0) / CELL) + 1;
const ROWS = Math.ceil((mm(ROOM.bounds.maxZ) - Z0) / CELL) + 1;

/** Between the desk and the sofa, on the way from the hall to the glazing. */
export const START: FloorPoint = [3.2, 1.3];

const centre = (cell: number): FloorPoint => [
  X0 + (cell % COLS) * CELL,
  Z0 + Math.floor(cell / COLS) * CELL,
];

const cellAt = (x: number, z: number): number =>
  Math.round((z - Z0) / CELL) * COLS + Math.round((x - X0) / CELL);

const STEPS: Array<[number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

/** Neighbours that can be stepped to without cutting a corner. */
const neighbours = (cell: number, open: Uint8Array): Array<[number, number]> => {
  const col = cell % COLS;
  const row = Math.floor(cell / COLS);
  const result: Array<[number, number]> = [];
  for (const [dc, dr, cost] of STEPS) {
    const c = col + dc;
    const r = row + dr;
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue;
    if (!open[r * COLS + c]) continue;
    if (dc !== 0 && dr !== 0 && (!open[row * COLS + c] || !open[r * COLS + col])) continue;
    result.push([r * COLS + c, cost]);
  }
  return result;
};

/** One for the empty room and one for the furnished one. */
const reachable = new Map<boolean, Uint8Array>();

/** Cells that can be walked to from the living room. Built on first use. */
const reachableCells = (): Uint8Array => {
  const known = reachable.get(isFurnished());
  if (known) return known;
  const open = new Uint8Array(COLS * ROWS);
  for (let i = 0; i < open.length; i++) open[i] = canStand(...centre(i)) ? 1 : 0;
  const seen = new Uint8Array(open.length);
  const queue = [cellAt(...START)];
  seen[queue[0]] = 1;
  while (queue.length > 0) {
    for (const [next] of neighbours(queue.pop()!, open)) {
      if (seen[next]) continue;
      seen[next] = 1;
      queue.push(next);
    }
  }
  reachable.set(isFurnished(), seen);
  return seen;
};

/** Closest reachable cell, or -1 when the floor there is out of reach. */
const nearestCell = (x: number, z: number): number => {
  const cells = reachableCells();
  const reach = Math.ceil(SNAP / CELL);
  const col = Math.round((x - X0) / CELL);
  const row = Math.round((z - Z0) / CELL);
  let best = -1;
  let bestDistance = SNAP;
  for (let r = Math.max(0, row - reach); r <= Math.min(ROWS - 1, row + reach); r++) {
    for (let c = Math.max(0, col - reach); c <= Math.min(COLS - 1, col + reach); c++) {
      const cell = r * COLS + c;
      if (!cells[cell]) continue;
      const [cx, cz] = centre(cell);
      const distance = Math.hypot(cx - x, cz - z);
      if (distance < bestDistance) {
        best = cell;
        bestDistance = distance;
      }
    }
  }
  return best;
};

/** Closest floor to stand on. */
export const freeFloorNear = (x: number, z: number): FloorPoint => {
  const cell = nearestCell(x, z);
  return cell < 0 ? START : centre(cell);
};

const clearLine = (a: FloorPoint, b: FloorPoint): boolean => {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!canStand(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false;
  }
  return true;
};

/** A* over the reachable cells. */
const cellPath = (start: number, goal: number): number[] => {
  const cells = reachableCells();
  const [gx, gz] = centre(goal);
  const heuristic = (cell: number) => {
    const [x, z] = centre(cell);
    return Math.hypot(gx - x, gz - z) / CELL;
  };
  const cost = new Float32Array(cells.length).fill(Infinity);
  const from = new Int32Array(cells.length).fill(-1);
  const closed = new Uint8Array(cells.length);
  cost[start] = 0;
  const open: Array<{ cell: number; score: number }> = [
    { cell: start, score: heuristic(start) },
  ];
  while (open.length > 0) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].score < open[best].score) best = i;
    }
    const { cell } = open[best];
    open[best] = open[open.length - 1];
    open.pop();
    if (cell === goal) break;
    if (closed[cell]) continue;
    closed[cell] = 1;
    for (const [next, step] of neighbours(cell, cells)) {
      const total = cost[cell] + step;
      if (total >= cost[next]) continue;
      cost[next] = total;
      from[next] = cell;
      open.push({ cell: next, score: total + heuristic(next) });
    }
  }
  const path: number[] = [];
  for (let cell = goal; cell !== -1; cell = from[cell]) path.unshift(cell);
  return path;
};

/**
 * Straight legs from `from` to the reachable point closest to `to`, without
 * the start. `null` when there is no floor near the target.
 */
export const findPath = (from: FloorPoint, to: FloorPoint): FloorPoint[] | null => {
  const goal = nearestCell(...to);
  const start = nearestCell(...from);
  if (goal < 0 || start < 0) return null;
  const end = canStand(...to) && clearLine(centre(goal), to) ? to : centre(goal);
  if (clearLine(from, end)) return [end];

  const points = [...cellPath(start, goal).map(centre), end];
  const legs: FloorPoint[] = [];
  let anchor = from;
  let i = 0;
  while (i < points.length) {
    // Furthest point in a straight line from here
    let next = i;
    for (let j = points.length - 1; j > i; j--) {
      if (clearLine(anchor, points[j])) {
        next = j;
        break;
      }
    }
    legs.push(points[next]);
    anchor = points[next];
    i = next + 1;
  }
  return legs;
};
