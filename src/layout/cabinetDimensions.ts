import { APPLIANCES, CABINETS } from "../catalog";
import { LAYOUT_LIST } from "../data/layouts";
import {
  CORNER_DOOR_POST,
  FRONT_GAP,
  PANEL,
} from "../units";
import { wallFrame } from "./wallFrame";
import type { KitchenLayout, ModulePlacement, RunDef } from "./types";

export type RowId = "base" | "upper" | "top";

export type DimensionIssueCode =
  | "carcass-overlap"
  | "door-overlap"
  | "door-gap"
  | "corner-post-gap"
  | "corner-butt"
  | "unknown-catalog";

export type DimensionIssue = {
  code: DimensionIssueCode;
  severity: "error" | "warning";
  layoutId: string;
  runId: string;
  row: RowId | "corner";
  message: string;
  /** Overlap (+) or empty gap (− relative to expected) in mm when relevant. */
  deltaMm?: number;
};

export type RunSpan = {
  id: string;
  catalogId: string;
  start: number;
  end: number;
  /** Declared empty space before this carcass. */
  gapBefore: number;
};

export type DoorLeaf = {
  id: string;
  parentId: string;
  start: number;
  end: number;
};

export type RowReport = {
  runId: string;
  row: RowId;
  carcasses: RunSpan[];
  doors: DoorLeaf[];
  /** Reserved L-corner post strip along this row, if any. */
  cornerPost?: { start: number; end: number };
};

export type DimensionReport = {
  layoutId: string;
  ok: boolean;
  rows: RowReport[];
  issues: DimensionIssue[];
};

const TOL = 0.5;

const moduleWidth = (placement: ModulePlacement): number => {
  const cab = CABINETS[placement.catalog];
  if (cab) return cab.width;
  const app = APPLIANCES[placement.catalog];
  if (app) return app.size.width;
  return NaN;
};

const hasFront = (catalogId: string): boolean => {
  const cab = CABINETS[catalogId];
  if (!cab) {
    const app = APPLIANCES[catalogId];
    return Boolean(app?.openable);
  }
  return (
    cab.front.type === "door" ||
    cab.front.type === "doubleDoor" ||
    cab.front.type === "drawers" ||
    cab.front.type === "dropDoor" ||
    cab.front.type === "stackedDoors" ||
    cab.front.type === "applianceFront"
  );
};

const isDoubleDoor = (catalogId: string) =>
  CABINETS[catalogId]?.front.type === "doubleDoor";

/** Pack placements into carcass spans along a run. */
export const packRow = (
  run: RunDef,
  row: RowId,
): { spans: RunSpan[]; issues: Omit<DimensionIssue, "layoutId">[] } => {
  const items =
    row === "base" ? run.base : row === "top" ? (run.top ?? []) : (run.upper ?? []);
  const spans: RunSpan[] = [];
  const issues: Omit<DimensionIssue, "layoutId">[] = [];
  let cursor = run.offset;

  items.forEach((placement, i) => {
    const gapBefore = placement.gapBefore ?? 0;
    cursor += gapBefore;
    const width = moduleWidth(placement);
    if (!Number.isFinite(width)) {
      issues.push({
        code: "unknown-catalog",
        severity: "error",
        runId: run.id,
        row,
        message: `Unknown catalog id "${placement.catalog}"`,
      });
      return;
    }
    const start = cursor;
    const end = cursor + width;
    spans.push({
      id: `${run.id}-${row}-${i}-${placement.catalog}`,
      catalogId: placement.catalog,
      start,
      end,
      gapBefore,
    });
    cursor = end;
  });

  for (let i = 1; i < spans.length; i++) {
    const prev = spans[i - 1];
    const next = spans[i];
    const overlap = prev.end - next.start;
    if (overlap > TOL) {
      issues.push({
        code: "carcass-overlap",
        severity: "error",
        runId: run.id,
        row,
        message: `Carcass overlap ${overlap.toFixed(1)} mm: ${prev.id} ends at ${prev.end}, ${next.id} starts at ${next.start}`,
        deltaMm: overlap,
      });
    }
  }

  return { spans, issues };
};

/**
 * Door / drawer leaf spans along the run, matching Front.tsx:
 * each leaf is inset by FRONT_GAP/2 from its opening edges.
 */
export const doorLeavesForSpan = (span: RunSpan): DoorLeaf[] => {
  if (!hasFront(span.catalogId)) return [];

  const cab = CABINETS[span.catalogId];
  // Dual-face L corner: north face stops short of the blind square + post.
  if (cab?.isCorner && cab.cornerReturn && cab.front.type === "drawers") {
    const post = CORNER_DOOR_POST;
    const blind = cab.depth;
    const side = cab.cornerReturnSide ?? "start";
    const usable = Math.max(span.end - span.start - blind - post, 0);
    if (usable < 200) {
      // Fallback: whole face minus post at the return seam
      const start =
        side === "start" ? span.start + post : span.start;
      const end = side === "start" ? span.end : span.end - post;
      return singleLeaf(`${span.id}-main`, span.id, start, end);
    }
    const start =
      side === "start" ? span.start + blind + post : span.start;
    const end =
      side === "start" ? span.end : span.end - blind - post;
    return singleLeaf(`${span.id}-main`, span.id, start, end);
  }

  if (isDoubleDoor(span.catalogId)) {
    const mid = (span.start + span.end) / 2;
    return [
      ...singleLeaf(`${span.id}-L`, span.id, span.start, mid),
      ...singleLeaf(`${span.id}-R`, span.id, mid, span.end),
    ];
  }

  return singleLeaf(span.id, span.id, span.start, span.end);
};

const singleLeaf = (
  id: string,
  parentId: string,
  openingStart: number,
  openingEnd: number,
): DoorLeaf[] => {
  const start = openingStart + FRONT_GAP / 2;
  const end = openingEnd - FRONT_GAP / 2;
  if (end - start < TOL) return [];
  return [{ id, parentId, start, end }];
};

/** Return-leg drawers projected onto the neighbouring west run (from south). */
export const cornerReturnDoorOnWest = (
  northSpan: RunSpan,
  westWallLength: number,
): DoorLeaf | null => {
  const cab = CABINETS[northSpan.catalogId];
  if (!cab?.isCorner || !cab.cornerReturn) return null;
  if (cab.front.type !== "drawers") return null;

  const returnLen = cab.cornerReturn;
  const returnExtra = Math.max(returnLen - cab.depth, 200);
  const faceWidth = Math.max(returnExtra - PANEL - CORNER_DOOR_POST, 150);
  // Tip of return butts west run end; tip panel, then drawers, then post, then square.
  const tip = westWallLength - returnLen;
  const openingStart = tip + PANEL;
  const openingEnd = openingStart + faceWidth;
  const [leaf] = singleLeaf(
    `${northSpan.id}-return`,
    northSpan.id,
    openingStart,
    openingEnd,
  );
  return leaf ?? null;
};

const checkDoorPacking = (
  runId: string,
  row: RowId,
  doors: DoorLeaf[],
): Omit<DimensionIssue, "layoutId">[] => {
  const issues: Omit<DimensionIssue, "layoutId">[] = [];
  const sorted = [...doors].sort((a, b) => a.start - b.start || a.end - b.end);

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const next = sorted[i];
    const overlap = prev.end - next.start;
    if (overlap > TOL) {
      issues.push({
        code: "door-overlap",
        severity: "error",
        runId,
        row,
        message: `Door overlap ${overlap.toFixed(1)} mm: ${prev.id} [${prev.start.toFixed(1)}–${prev.end.toFixed(1)}] vs ${next.id} [${next.start.toFixed(1)}–${next.end.toFixed(1)}]`,
        deltaMm: overlap,
      });
      continue;
    }
    // Same parent (double door) or abutting openings: expect ~FRONT_GAP between leaves
    const gap = next.start - prev.end;
    const sameCabinet = prev.parentId === next.parentId;
    if (sameCabinet && Math.abs(gap - FRONT_GAP) > TOL) {
      issues.push({
        code: "door-gap",
        severity: "warning",
        runId,
        row,
        message: `Double-door reveal ${gap.toFixed(1)} mm between ${prev.id} and ${next.id} (expected ${FRONT_GAP} mm)`,
        deltaMm: gap - FRONT_GAP,
      });
    }
  }

  return issues;
};

/**
 * Doors must not enter a reserved corner-post strip.
 * Post strip is [start, end) along the run.
 */
const checkDoorsClearPost = (
  runId: string,
  row: RowId,
  doors: DoorLeaf[],
  post: { start: number; end: number },
): Omit<DimensionIssue, "layoutId">[] => {
  const issues: Omit<DimensionIssue, "layoutId">[] = [];
  for (const door of doors) {
    const overlap = Math.min(door.end, post.end) - Math.max(door.start, post.start);
    if (overlap > TOL) {
      issues.push({
        code: "corner-post-gap",
        severity: "error",
        runId,
        row,
        message: `Door ${door.id} overlaps corner post by ${overlap.toFixed(1)} mm (post ${post.start}–${post.end})`,
        deltaMm: overlap,
      });
    }
  }
  return issues;
};

const analyzeCornerButt = (
  layout: KitchenLayout,
): Omit<DimensionIssue, "layoutId">[] => {
  const issues: Omit<DimensionIssue, "layoutId">[] = [];
  const west = layout.runs.find((r) => r.id === "west");
  const north = layout.runs.find((r) => r.id === "north");
  if (!west || !north) return issues;

  const westWall = wallFrame(west.wall);
  const { spans: westBase } = packRow(west, "base");
  const { spans: northBase } = packRow(north, "base");
  if (westBase.length === 0 || northBase.length === 0) return issues;

  const westEnd = westBase[westBase.length - 1].end;
  const corner = northBase.find((s) => CABINETS[s.catalogId]?.isCorner);
  if (!corner) return issues;

  const returnLen = CABINETS[corner.catalogId]?.cornerReturn ?? 0;
  if (returnLen <= 0) return issues;

  const expectedWestEnd = westWall.length - returnLen;
  const delta = westEnd - expectedWestEnd;
  if (Math.abs(delta) > TOL) {
    issues.push({
      code: "corner-butt",
      severity: "error",
      runId: "west",
      row: "corner",
      message: `West base ends at ${westEnd} mm but should butt the north corner return at ${expectedWestEnd} mm (wall ${westWall.length} − return ${returnLen})`,
      deltaMm: delta,
    });
  }

  // West doors vs return drawers on the same elevation
  const westDoors = westBase.flatMap(doorLeavesForSpan);
  const returnDoor = cornerReturnDoorOnWest(corner, westWall.length);
  if (returnDoor) {
    for (const door of westDoors) {
      const overlap = Math.min(door.end, returnDoor.end) - Math.max(door.start, returnDoor.start);
      if (overlap > TOL) {
        issues.push({
          code: "door-overlap",
          severity: "error",
          runId: "west",
          row: "base",
          message: `West door ${door.id} overlaps corner return door ${returnDoor.id} by ${overlap.toFixed(1)} mm`,
          deltaMm: overlap,
        });
      }
    }
    // Post notch on the return (between drawers and corner square)
    const postStart = westWall.length - CABINETS[corner.catalogId]!.depth - CORNER_DOOR_POST;
    const postEnd = westWall.length - CABINETS[corner.catalogId]!.depth;
    if (returnDoor.end > postStart + TOL) {
      issues.push({
        code: "corner-post-gap",
        severity: "error",
        runId: "north",
        row: "base",
        message: `Corner return door extends into the ${CORNER_DOOR_POST} mm post zone (${returnDoor.end.toFixed(1)} > ${postStart})`,
        deltaMm: returnDoor.end - postStart,
      });
    }
    void postEnd;
  }

  // North main-face drawers must clear the post at the inner L when the
  // face is wide enough to sit past the blind square (see Cabinet.tsx).
  const cab = CABINETS[corner.catalogId]!;
  const usable =
    corner.end - corner.start - cab.depth - CORNER_DOOR_POST;
  if (usable >= 200) {
    const mainDoors = doorLeavesForSpan(corner);
    const northPost = {
      start: corner.start + cab.depth,
      end: corner.start + cab.depth + CORNER_DOOR_POST,
    };
    issues.push(
      ...checkDoorsClearPost("north", "base", mainDoors, northPost),
    );
  }

  return issues;
};

/**
 * Wall / top L: north run must reserve CORNER_DOOR_POST before the first
 * cabinet when the west wall bank stops short of the L (gapBefore), or both
 * banks must leave the post when they meet.
 */
const analyzeWallCornerPost = (
  layout: KitchenLayout,
  row: "upper" | "top",
): { post?: { start: number; end: number }; issues: Omit<DimensionIssue, "layoutId">[] } => {
  const issues: Omit<DimensionIssue, "layoutId">[] = [];
  const west = layout.runs.find((r) => r.id === "west");
  const north = layout.runs.find((r) => r.id === "north");
  if (!west || !north) return { issues };

  const items = row === "upper" ? north.upper : north.top;
  if (!items?.length) return { issues };

  const westWall = wallFrame(west.wall);
  const { spans: westSpans } = packRow(west, row);
  const { spans: northSpans } = packRow(north, row);
  if (northSpans.length === 0) return { issues };

  const first = northSpans[0];
  const westEnd = westSpans.length ? westSpans[westSpans.length - 1].end : 0;
  const westLast = westSpans[westSpans.length - 1];
  const northFirstCab = CABINETS[first.catalogId];
  const westLastCab = westLast ? CABINETS[westLast.catalogId] : undefined;
  // Blind / open ends (e.g. top-deep-corner fill) don't need a door post
  if (
    northFirstCab?.front.type === "none" ||
    northFirstCab?.front.type === "open" ||
    westLastCab?.front.type === "none" ||
    westLastCab?.front.type === "open"
  ) {
    return { issues };
  }

  const westReachesL = westSpans.length > 0 && westWall.length - westEnd <= 150;

  // Post strip on the north run: either the trailing CORNER_DOOR_POST of the
  // leading gap, or [0, CORNER_DOOR_POST] when banks kiss at the L.
  let post: { start: number; end: number };
  if (westReachesL) {
    // Banks meet at the L — post notch is at the origin of the north run and
    // the north end of the west run. Carcasses must stop short / gap clear.
    post = { start: 0, end: CORNER_DOOR_POST };
    if (first.start < CORNER_DOOR_POST - TOL) {
      issues.push({
        code: "corner-post-gap",
        severity: "error",
        runId: "north",
        row,
        message: `North ${row} starts at ${first.start} mm — need ≥ ${CORNER_DOOR_POST} mm for the corner door post`,
        deltaMm: CORNER_DOOR_POST - first.start,
      });
    }
    if (westEnd > westWall.length - CORNER_DOOR_POST + TOL) {
      issues.push({
        code: "corner-post-gap",
        severity: "error",
        runId: "west",
        row,
        message: `West ${row} ends at ${westEnd} mm — need to stop by ${westWall.length - CORNER_DOOR_POST} mm so the ${CORNER_DOOR_POST} mm corner door post fits`,
        deltaMm: westEnd - (westWall.length - CORNER_DOOR_POST),
      });
    }
  } else {
    const gap = first.gapBefore;
    if (gap < CORNER_DOOR_POST - TOL) {
      issues.push({
        code: "corner-post-gap",
        severity: "error",
        runId: "north",
        row,
        message: `North ${row} gapBefore ${gap} mm is shorter than the ${CORNER_DOOR_POST} mm corner door post`,
        deltaMm: CORNER_DOOR_POST - gap,
      });
    }
    // Post sits in the last CORNER_DOOR_POST of the leading gap
    post = {
      start: Math.max(0, first.start - CORNER_DOOR_POST),
      end: first.start,
    };
  }

  const northDoors = northSpans.flatMap(doorLeavesForSpan);
  issues.push(...checkDoorsClearPost("north", row, northDoors, post));

  if (westReachesL && westSpans.length) {
    const westPost = {
      start: westWall.length - CORNER_DOOR_POST,
      end: westWall.length,
    };
    const westDoors = westSpans.flatMap(doorLeavesForSpan);
    issues.push(...checkDoorsClearPost("west", row, westDoors, westPost));
  }

  return { post, issues };
};

/** Full dimension pass for one kitchen layout. */
export const analyzeLayout = (
  layout: KitchenLayout,
  layoutId: string,
): DimensionReport => {
  const rows: RowReport[] = [];
  const issues: DimensionIssue[] = [];
  const tag = (partial: Omit<DimensionIssue, "layoutId">): DimensionIssue => ({
    ...partial,
    layoutId,
  });

  for (const run of layout.runs) {
    for (const row of ["base", "upper", "top"] as const) {
      const { spans, issues: packIssues } = packRow(run, row);
      if (spans.length === 0 && packIssues.length === 0) continue;
      const doors = spans.flatMap(doorLeavesForSpan);
      issues.push(...packIssues.map(tag));
      issues.push(...checkDoorPacking(run.id, row, doors).map(tag));
      rows.push({ runId: run.id, row, carcasses: spans, doors });
    }
  }

  issues.push(...analyzeCornerButt(layout).map(tag));

  for (const row of ["upper", "top"] as const) {
    const { post, issues: postIssues } = analyzeWallCornerPost(layout, row);
    issues.push(...postIssues.map(tag));
    if (post) {
      const northRow = rows.find((r) => r.runId === "north" && r.row === row);
      if (northRow) northRow.cornerPost = post;
    }
  }

  return {
    layoutId,
    ok: issues.every((i) => i.severity !== "error"),
    rows,
    issues,
  };
};

export const analyzeAllLayouts = (): DimensionReport[] =>
  LAYOUT_LIST.map((v) => analyzeLayout(v.layout, v.id));

/** CLI-friendly summary lines. */
export const formatReport = (report: DimensionReport): string => {
  const lines = [
    `${report.ok ? "PASS" : "FAIL"}  ${report.layoutId}  (${report.issues.length} issue${report.issues.length === 1 ? "" : "s"})`,
  ];
  for (const issue of report.issues) {
    lines.push(
      `  [${issue.severity}] ${issue.code} · ${issue.runId}/${issue.row}: ${issue.message}`,
    );
  }
  return lines.join("\n");
};
