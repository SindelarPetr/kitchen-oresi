import { CABINETS, APPLIANCES, COUNTERTOPS } from "../catalog";
import {
  BACKSPLASH_TO_UPPER_GAP,
  BASE_CARCASS_HEIGHT,
  COUNTER_THICKNESS,
  MIN_WALKWAY,
  PLINTH_HEIGHT,
  TOP_CABINET_BOTTOM,
  TOP_CABINET_HEIGHT,
  WALL_CABINET_BOTTOM,
  WALL_CABINET_HEIGHT,
  worktopDepthFromCarcass,
} from "../units";
import { ROOM } from "../data/room";
import { KITCHEN } from "../data/kitchen";
import { LIGHTING } from "../data/lighting";
import { rectAroundHole, spanAroundHoles } from "./countertopGeometry";
import { sinkCutoutFromWall } from "./sinkLayout";
import { wallFrame, wallThicknessOf } from "./wallFrame";
import type {
  BoxSegment,
  CircuitDef,
  DimensionChain,
  KitchenLayout,
  LightingPlan,
  ModulePlacement,
  ResolvedFitting,
  ResolvedModule,
  ResolvedScene,
  RoomDef,
  RunDef,
  WalkwayGap,
} from "./types";

const isDev = typeof import.meta !== "undefined" && import.meta.env?.DEV;

const warn = (msg: string) => {
  if (isDev) console.warn(`[layout] ${msg}`);
};

const moduleWidth = (placement: ModulePlacement): number => {
  const cab = CABINETS[placement.catalog];
  if (cab) return cab.width;
  const app = APPLIANCES[placement.catalog];
  if (app) return app.size.width;
  warn(`Unknown catalog id: ${placement.catalog}`);
  return 600;
};

const moduleDepth = (placement: ModulePlacement): number => {
  const cab = CABINETS[placement.catalog];
  if (cab) return cab.depth;
  const app = APPLIANCES[placement.catalog];
  if (app) return app.size.depth;
  return 560;
};

const applyFittedSink = (
  fitted: ModulePlacement["fitted"] | undefined,
  cabinetWidth: number,
  sinkOverride?: string,
): ModulePlacement["fitted"] => {
  if (!fitted?.sink || !sinkOverride) return fitted;
  const next = APPLIANCES[sinkOverride];
  if (!next?.bowls) return fitted;
  if ((next.minCabinetWidthMm ?? 0) > cabinetWidth) return fitted;
  return { ...fitted, sink: sinkOverride };
};

const resolveRunModules = (
  run: RunDef,
  row: "base" | "upper" | "top",
  items: ModulePlacement[],
  yBottom: number,
  sinkOverride?: string,
): ResolvedModule[] => {
  const frame = wallFrame(run.wall);
  let cursor = run.offset;
  const out: ResolvedModule[] = [];

  for (let i = 0; i < items.length; i++) {
    const placement = items[i];
    cursor += placement.gapBefore ?? 0;
    const width = moduleWidth(placement);
    const depth = moduleDepth(placement);
    const cab = CABINETS[placement.catalog];
    const app = APPLIANCES[placement.catalog];

    const mid = cursor + width / 2;
    const cx = frame.origin[0] + frame.along[0] * mid + frame.outward[0] * (depth / 2);
    const cz = frame.origin[1] + frame.along[1] * mid + frame.outward[1] * (depth / 2);

    let height = cab?.height ?? app?.size.height ?? BASE_CARCASS_HEIGHT;
    let kind: ResolvedModule["kind"] = cab?.kind ?? "appliance";
    let openable = app?.openable
      ? { ...app.openable, hingeSide: placement.hinge }
      : cab?.front.type === "dropDoor"
        ? {
            hinge: "drop" as const,
            openAngle: 70,
            hingeSide: placement.hinge,
          }
        : cab?.front.type === "door" ||
            cab?.front.type === "doubleDoor" ||
            cab?.front.type === "drawers" ||
            cab?.front.type === "stackedDoors" ||
            cab?.id === "tall-oven-600"
          ? {
              hinge: (placement.hinge ?? "left") as "left" | "right",
              openAngle:
                cab?.front.type === "drawers" ? 0 : 95,
              hingeSide: placement.hinge ?? "left",
            }
          : undefined;

    if (placement.integrated && app?.housing) {
      const housing = CABINETS[app.housing];
      if (housing) {
        height = housing.height;
        kind = housing.kind;
      }
    }

    // Tall units share the same white plinth as base cabinets
    const sitsOnPlinth = kind === "tall";
    const sitsOnFloor =
      !sitsOnPlinth &&
      (app?.mount === "floor" || (Boolean(app) && !cab && row === "base"));
    const y = sitsOnPlinth ? PLINTH_HEIGHT : sitsOnFloor ? 0 : yBottom;

    const id = `${run.id}-${row}-${i}-${placement.catalog}`;
    out.push({
      id,
      runId: run.id,
      catalogId: placement.catalog,
      kind,
      row,
      position: [cx, y, cz],
      rotationY: frame.rotationY,
      size: { width, depth, height },
      openable,
      fitted: applyFittedSink(placement.fitted, width, sinkOverride),
      integrated: placement.integrated,
      isCorner: cab?.isCorner,
      cutout: cab?.cutout,
      finishId: placement.finish,
    });

    cursor += width;
  }

  if (cursor - run.offset > frame.length - run.offset + 1) {
    warn(`Run "${run.id}" ${row} overflows wall (${cursor - run.offset}mm > ${frame.length - run.offset}mm)`);
  }

  return out;
};

/**
 * Mid-wall + ceiling cabinet pairs share one open cavity (no horizontal divider).
 * The upper module grows a continuous carcass; the top module keeps its door only.
 * Tall columns and base units are untouched.
 *
 * Skip the merge when the top strip is deeper than the mid unit (column-depth
 * ceiling cabinets) so those tops keep their own full-depth carcass.
 */
const openStackedWallCavities = (
  run: RunDef,
  upper: ResolvedModule[],
  top: ResolvedModule[],
) => {
  if (upper.length === 0 || top.length === 0) return;
  const uSpans = runLocalSpans(run, "upper");
  const tSpans = runLocalSpans(run, "top");
  for (let i = 0; i < upper.length; i++) {
    const us = uSpans[i];
    for (let j = 0; j < top.length; j++) {
      const ts = tSpans[j];
      const overlap = Math.min(us.end, ts.end) - Math.max(us.start, ts.start);
      if (overlap < Math.min(us.width, ts.width) * 0.5) continue;
      if (top[j].size.depth > upper[i].size.depth + 1) continue;
      // Open shelves keep their own cavity — don't merge a door strip into them
      const uFront = CABINETS[upper[i].catalogId]?.front.type;
      const tFront = CABINETS[top[j].catalogId]?.front.type;
      // Microwave / appliance housings keep their own cavity
      if (
        uFront === "open" ||
        uFront === "none" ||
        tFront === "open" ||
        tFront === "none"
      )
        continue;
      upper[i].carcassOpenTop = true;
      upper[i].stackExtraHeight = top[j].size.height;
      top[j].carcassOpenBottom = true;
    }
  }
};

const runLocalSpans = (run: RunDef, row: "base" | "upper" | "top") => {
  const items =
    row === "base" ? run.base : row === "top" ? (run.top ?? []) : (run.upper ?? []);
  let cursor = run.offset;
  return items.map((placement) => {
    cursor += placement.gapBefore ?? 0;
    const width = moduleWidth(placement);
    const start = cursor;
    cursor += width;
    return { placement, start, end: cursor, width };
  });
};

type LocalRect = { x: number; z: number; w: number; d: number };

/** Sink / hob cutouts in a run's local coordinates (X along wall, Z outward). */
const runCutoutRects = (run: RunDef, sinkOverride?: string): LocalRect[] => {
  const holes: LocalRect[] = [];
  for (const span of runLocalSpans(run, "base")) {
    const cab = CABINETS[span.placement.catalog];
    if (!cab) continue;
    if (cab.cutout === "sink") {
      const sinkId = applyFittedSink(
        span.placement.fitted,
        span.width,
        sinkOverride,
      )?.sink;
      const sink = sinkId ? APPLIANCES[sinkId] : undefined;
      const bowlW = Math.min(sink?.size.width ?? 480, span.width - 80);
      const bowlD = sink?.size.depth ?? 400;
      const { z, d } = sinkCutoutFromWall(bowlD);
      holes.push({
        x: span.start + (span.width - bowlW) / 2,
        z,
        w: bowlW,
        d,
      });
    } else if (cab.cutout === "hob") {
      const hobId = span.placement.fitted?.hob;
      const hob = hobId ? APPLIANCES[hobId] : undefined;
      const hobW = hob?.size.width ?? 560;
      const hobD = hob?.size.depth ?? 490;
      const depthInset = Math.max(20, (cab.depth - hobD) / 2);
      holes.push({
        x: span.start + (span.width - hobW) / 2,
        z: depthInset,
        w: hobW,
        d: hobD,
      });
    }
  }
  return holes;
};

/** Axis-aligned world XZ rect from a run-local rect. */
const localRectToWorld = (runWall: RunDef["wall"], local: LocalRect): LocalRect => {
  const frame = wallFrame(runWall);
  const corners: Array<[number, number]> = [
    [local.x, local.z],
    [local.x + local.w, local.z],
    [local.x, local.z + local.d],
    [local.x + local.w, local.z + local.d],
  ].map(([lx, lz]) => [
    frame.origin[0] + frame.along[0] * lx + frame.outward[0] * lz,
    frame.origin[1] + frame.along[1] * lx + frame.outward[1] * lz,
  ]);
  const xs = corners.map((c) => c[0]);
  const zs = corners.map((c) => c[1]);
  const x0 = Math.min(...xs);
  const z0 = Math.min(...zs);
  return { x: x0, z: z0, w: Math.max(...xs) - x0, d: Math.max(...zs) - z0 };
};

/** Run-local rect from a world XZ AABB (valid for axis-aligned wall frames). */
const worldRectToLocal = (runWall: RunDef["wall"], world: LocalRect): LocalRect => {
  const frame = wallFrame(runWall);
  const corners: Array<[number, number]> = [
    [world.x, world.z],
    [world.x + world.w, world.z],
    [world.x, world.z + world.d],
    [world.x + world.w, world.z + world.d],
  ].map(([wx, wz]) => [
    (wx - frame.origin[0]) * frame.along[0] + (wz - frame.origin[1]) * frame.along[1],
    (wx - frame.origin[0]) * frame.outward[0] +
      (wz - frame.origin[1]) * frame.outward[1],
  ]);
  const xs = corners.map((c) => c[0]);
  const zs = corners.map((c) => c[1]);
  const x0 = Math.min(...xs);
  const z0 = Math.min(...zs);
  return { x: x0, z: z0, w: Math.max(...xs) - x0, d: Math.max(...zs) - z0 };
};

/** All appliance cutouts in world XZ — used so L-returns can't cover another run's sink/hob. */
const collectWorldCutouts = (
  kitchen: KitchenLayout,
  sinkOverride?: string,
): LocalRect[] => {
  const out: LocalRect[] = [];
  for (const run of kitchen.runs) {
    for (const local of runCutoutRects(run, sinkOverride)) {
      out.push(localRectToWorld(run.wall, local));
    }
  }
  return out;
};

const buildCountertops = (
  run: RunDef,
  baseModules: ResolvedModule[],
  countertopId: string,
  worldCutouts: LocalRect[],
): BoxSegment[] => {
  if (baseModules.length === 0) return [];
  const frame = wallFrame(run.wall);
  const thickness = COUNTERTOPS[countertopId as keyof typeof COUNTERTOPS]?.thickness ?? COUNTER_THICKNESS;
  const carcassDepth = Math.max(...baseModules.map((m) => m.size.depth));
  // Past door/drawer fronts by WORKTOP_FRONT_OVERHANG
  const depth = worktopDepthFromCarcass(carcassDepth);
  const spans = runLocalSpans(run, "base");
  // Skip tall/appliance-only modules (e.g. fridge) — no worktop over them
  const counterSpans = spans.filter((s) => {
    const cab = CABINETS[s.placement.catalog];
    return cab && (cab.kind === "base" || cab.isCorner);
  });
  if (counterSpans.length === 0) return [];
  let start = counterSpans[0].start;
  let end = counterSpans[counterSpans.length - 1].end;
  // West owns the L corner square: carry through to the north wall.
  if (run.id === "west") {
    end = Math.max(end, frame.length);
  }
  // North butts the west slab's front face — do not also cover x 0…depth
  // (that double-cover showed as two overlapping textures in the corner).
  if (run.id === "north") {
    start = depth;
    end = Math.max(end, frame.length + wallThicknessOf("jog"));
  }
  const y = PLINTH_HEIGHT + BASE_CARCASS_HEIGHT + thickness / 2;

  // Build in local run space then transform: local X along wall, local Z outward
  const outer = { x: start, z: 0, w: end - start, d: depth };
  let parts: LocalRect[] = [outer];

  // L-return worktop for corner units — only the leg past the main slab, which
  // already reaches the full worktop depth. It stops at the return length so it
  // butts the neighbouring run's slab instead of overlapping it.
  for (const span of counterSpans) {
    const cab = CABINETS[span.placement.catalog];
    if (!cab?.isCorner) continue;
    const legEnd = Math.max(cab.cornerReturn ?? cab.width, cab.depth + 200);
    if (legEnd <= depth) continue;
    parts.push({
      x: span.start,
      z: depth,
      w: depth,
      d: legEnd - depth,
    });
  }

  // Punch every cutout (this run + others) so corner returns can't cover a sink/hob
  for (const world of worldCutouts) {
    const hole = worldRectToLocal(run.wall, world);
    parts = parts.flatMap((p) => rectAroundHole(p, hole));
  }

  return parts.map((p, i) => {
    const midX = p.x + p.w / 2;
    const midZ = p.z + p.d / 2;
    const wx = frame.origin[0] + frame.along[0] * midX + frame.outward[0] * midZ;
    const wz = frame.origin[1] + frame.along[1] * midX + frame.outward[1] * midZ;
    return {
      id: `${run.id}-ct-${i}`,
      position: [wx, y, wz] as [number, number, number],
      size: { width: p.w, depth: p.d, height: thickness },
      rotationY: frame.rotationY,
    };
  });
};

const buildPlinth = (run: RunDef, baseModules: ResolvedModule[]): BoxSegment[] => {
  if (baseModules.length === 0) return [];
  const frame = wallFrame(run.wall);
  const plinthSpans = runLocalSpans(run, "base").filter((s) => {
    const cab = CABINETS[s.placement.catalog];
    return cab && (cab.kind === "base" || cab.kind === "tall" || cab.isCorner);
  });
  if (plinthSpans.length === 0) return [];
  const carcassDepth = Math.max(...baseModules.map((m) => m.size.depth));
  const frontRecess = 20;
  const depth = carcassDepth - frontRecess;
  let start = plinthSpans[0].start;
  let end = plinthSpans[plinthSpans.length - 1].end;
  // Carry the kick through the L notch (same clear as the white slab)
  if (run.id === "west") {
    end = Math.max(end, frame.length);
  }
  if (run.id === "north") {
    start = 0;
    const jogT = wallThicknessOf("jog");
    end = Math.max(end, frame.length + jogT);
  }
  // Flush to the back wall (only the front is recessed). Overlap the start
  // wall by 2 mm so the side of a run doesn't show a dark crack.
  const rects: LocalRect[] = [
    { x: start - 2, z: 0, w: end - start + 4, d: depth },
  ];

  // Kickboard along a corner unit's blind return leg — only needed when the
  // neighbouring run doesn't already carry its plinth through this strip.
  // The north corner return lies along the west wall, which already kicks
  // through to the wall end, so the two just meet in a recessed L.
  for (const span of plinthSpans) {
    const cab = CABINETS[span.placement.catalog];
    if (!cab?.isCorner || run.id === "north") continue;
    const legEnd = cab.cornerReturn ?? cab.width;
    if (legEnd <= depth) continue;
    rects.push({
      x: span.start,
      z: depth,
      w: depth,
      d: legEnd - depth,
    });
  }

  return rects.map((r, i) => {
    const midX = r.x + r.w / 2;
    const midZ = r.z + r.d / 2;
    const cx = frame.origin[0] + frame.along[0] * midX + frame.outward[0] * midZ;
    const cz = frame.origin[1] + frame.along[1] * midX + frame.outward[1] * midZ;
    return {
      id: `${run.id}-plinth-${i}`,
      position: [cx, PLINTH_HEIGHT / 2, cz] as [number, number, number],
      size: { width: r.w, depth: r.d, height: PLINTH_HEIGHT },
      rotationY: frame.rotationY,
    };
  });
};

const buildBacksplash = (run: RunDef, baseModules: ResolvedModule[]): BoxSegment[] => {
  if (!run.backsplash || baseModules.length === 0) return [];
  const frame = wallFrame(run.wall);
  const counterSpans = runLocalSpans(run, "base").filter((s) => {
    const cab = CABINETS[s.placement.catalog];
    return cab && (cab.kind === "base" || cab.isCorner);
  });
  if (counterSpans.length === 0) return [];
  let start = counterSpans[0].start;
  let end = counterSpans[counterSpans.length - 1].end;
  // Carry splash through the L notch with the worktop / white slab
  if (run.id === "west") {
    end = Math.max(end, frame.length);
  }
  if (run.id === "north") {
    start = 0;
    end = Math.max(end, frame.length + wallThicknessOf("jog"));
  }
  const thickness = COUNTERTOPS[run.countertop ?? "cl-chromix-stribrny"]?.thickness ?? COUNTER_THICKNESS;
  const y0 = PLINTH_HEIGHT + BASE_CARCASS_HEIGHT + thickness;
  // Leave a thin white wall reveal under the wall cabinets (kept in future layouts too).
  const height = Math.min(
    run.backsplash.height,
    WALL_CABINET_BOTTOM - y0 - BACKSPLASH_TO_UPPER_GAP,
  );

  const windowHoles = ROOM.openings
    .filter((o) => o.kind === "window" && o.wall === run.wall)
    .map((o) => {
      if (o.kind !== "window") return null;
      return { start: o.x, end: o.x + o.width };
    })
    .filter(Boolean) as Array<{ start: number; end: number }>;

  const spans = spanAroundHoles(start, end, windowHoles);
  return spans.map((span, i) => {
    const mid = (span.start + span.end) / 2;
    const depth = 12;
    const cx = frame.origin[0] + frame.along[0] * mid + frame.outward[0] * (depth / 2);
    const cz = frame.origin[1] + frame.along[1] * mid + frame.outward[1] * (depth / 2);
    return {
      id: `${run.id}-splash-${i}`,
      position: [cx, y0 + height / 2, cz] as [number, number, number],
      size: { width: span.end - span.start, depth, height },
      rotationY: frame.rotationY,
    };
  });
};

const markWallLCornerPosts = (modules: ResolvedModule[]) => {
  for (const row of ["upper", "top"] as const) {
    const west = modules.filter(
      (m) => m.runId === "west" && m.row === row && m.kind === "wall",
    );
    const north = modules.filter(
      (m) => m.runId === "north" && m.row === row && m.kind === "wall",
    );
    if (west.length === 0 || north.length === 0) continue;
    const wLast = west[west.length - 1];
    const nFirst = north[0];
    const wFront = CABINETS[wLast.catalogId]?.front.type;
    const nFront = CABINETS[nFirst.catalogId]?.front.type;
    if (wFront === "open" || wFront === "none") continue;
    if (nFront === "open" || nFront === "none") continue;
    // West wall run must reach the L (within ~150 mm of the north wall)
    const westFrame = wallFrame("west");
    const alongDist =
      (wLast.position[0] - westFrame.origin[0]) * westFrame.along[0] +
      (wLast.position[2] - westFrame.origin[1]) * westFrame.along[1];
    const endAlong = alongDist + wLast.size.width / 2;
    if (westFrame.length - endAlong > 150) continue;
    wLast.cornerDoorPost = "end";
    nFirst.cornerDoorPost = "start";
  }
};

/** Split L base banks (west return + north face) get the same corner-post mark. */
const markBaseLCornerPosts = (modules: ResolvedModule[]) => {
  const west = modules.filter(
    (m) => m.runId === "west" && m.row === "base" && m.kind === "base",
  );
  const north = modules.filter(
    (m) => m.runId === "north" && m.row === "base" && m.kind === "base",
  );
  if (west.length === 0 || north.length === 0) return;
  const wLast = west[west.length - 1];
  const nFirst = north[0];
  // Skip legacy dual-face corner carcass — it has its own L filler
  if (CABINETS[wLast.catalogId]?.isCorner || CABINETS[nFirst.catalogId]?.isCorner) {
    return;
  }
  wLast.cornerDoorPost = "end";
  nFirst.cornerDoorPost = "start";
};

const buildUnderCabinetLeds = (
  circuit: CircuitDef,
  modules: ResolvedModule[],
): ResolvedFitting[] => {
  const out: ResolvedFitting[] = [];
  for (const mod of modules) {
    if (mod.row !== "upper" || mod.kind !== "wall") continue;
    const cab = CABINETS[mod.catalogId];
    if (!cab) continue;
    // Open shelves / fillers have no underside channel to mount a strip
    if (cab.front.type === "open" || cab.front.type === "none") continue;
    if (mod.size.width < 200) continue;

    // No strip over the hob — hood bay is lit by the extractor, not under-cabinet LED.
    // Hood is right-aligned in the wall unit (see Hood.tsx / Cabinet.tsx).
    const hoodId = mod.fitted?.hood;
    const hoodW = hoodId
      ? Math.min(APPLIANCES[hoodId]?.size.width ?? 0, mod.size.width)
      : 0;
    const freeW = mod.size.width - hoodW;
    if (freeW < 200) continue;

    // Centre of the remaining span (local −X side of the hood)
    const localX = hoodW > 0 ? -hoodW / 2 : 0;
    const cos = Math.cos(mod.rotationY);
    const sin = Math.sin(mod.rotationY);

    out.push({
      id: `${circuit.id}-${mod.id}`,
      circuitId: circuit.id,
      fitting: circuit.fitting,
      position: [
        mod.position[0] + localX * cos,
        mod.position[1],
        mod.position[2] - localX * sin,
      ],
      length: Math.max(freeW - 40, 120),
      depth: mod.size.depth,
      rotationY: mod.rotationY,
    });
  }
  return out;
};

const buildFittings = (
  lighting: LightingPlan,
  room: RoomDef,
  modules: ResolvedModule[],
): ResolvedFitting[] => {
  const out: ResolvedFitting[] = [];
  for (const circuit of lighting.circuits) {
    if (circuit.underCabinet) {
      out.push(...buildUnderCabinetLeds(circuit, modules));
    }
    if (circuit.grid) {
      const { rows, cols, inset } = circuit.grid;
      const usableW = room.width - inset * 2;
      const usableD = room.depth - inset * 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = inset + (cols === 1 ? usableW / 2 : (c / (cols - 1)) * usableW);
          const z = inset + (rows === 1 ? usableD / 2 : (r / (rows - 1)) * usableD);
          out.push({
            id: `${circuit.id}-${r}-${c}`,
            circuitId: circuit.id,
            fitting: circuit.fitting,
            position: [x, room.height - 5, z],
          });
        }
      }
    }
    if (circuit.at) {
      circuit.at.forEach(([x, z], i) => {
        out.push({
          id: `${circuit.id}-${i}`,
          circuitId: circuit.id,
          fitting: circuit.fitting,
          position: [x, room.height - (circuit.drop ?? 1500), z],
          drop: circuit.drop,
        });
      });
    }
  }
  return out;
};

const buildWalkways = (modules: ResolvedModule[]): WalkwayGap[] => {
  const base = modules.filter((m) => m.kind === "base" || m.kind === "tall");
  const gaps: WalkwayGap[] = [];

  // North run face to south wall
  const north = base.filter((m) => m.runId === "north");
  if (north.length) {
    const frontZ = Math.max(...north.map((m) => m.position[2] + m.size.depth / 2));
    const width = ROOM.depth - frontZ;
    gaps.push({
      id: "walk-north-south",
      from: [ROOM.width / 2, frontZ],
      to: [ROOM.width / 2, ROOM.depth],
      width,
      label: `${Math.round(width)} mm`,
    });
    if (width < MIN_WALKWAY) warn(`Walkway north→south is ${width}mm (< ${MIN_WALKWAY})`);
  }

  // West run face to east free space
  const west = base.filter((m) => m.runId === "west");
  if (west.length) {
    const frontX = Math.max(...west.map((m) => m.position[0] + m.size.depth / 2));
    const width = ROOM.width - frontX;
    gaps.push({
      id: "walk-west-east",
      from: [frontX, ROOM.depth / 2],
      to: [ROOM.width, ROOM.depth / 2],
      width,
      label: `${Math.round(width)} mm`,
    });
    if (width < MIN_WALKWAY) warn(`Walkway west→east is ${width}mm (< ${MIN_WALKWAY})`);
  }

  // East run face to west wall / free space
  const east = base.filter((m) => m.runId === "east");
  if (east.length) {
    const frontX = Math.min(...east.map((m) => m.position[0] - m.size.depth / 2));
    const width = frontX;
    gaps.push({
      id: "walk-east-west",
      from: [0, ROOM.depth / 2],
      to: [frontX, ROOM.depth / 2],
      width,
      label: `${Math.round(width)} mm`,
    });
    if (width < MIN_WALKWAY) warn(`Walkway east→west is ${width}mm (< ${MIN_WALKWAY})`);
  }

  return gaps;
};

const buildDimensions = (
  runs: RunDef[],
  modules: ResolvedModule[],
  room: RoomDef,
): DimensionChain[] => {
  const chains: DimensionChain[] = [];
  for (const run of runs) {
    const base = modules.filter((m) => m.runId === run.id && (m.kind === "base" || m.kind === "tall" || m.kind === "appliance"));
    // Prefer base row for dimensions
    const row = modules.filter((m) => m.runId === run.id && m.id.includes("-base-"));
    const items = row.length ? row : base;
    if (!items.length) continue;
    const frame = wallFrame(run.wall);
    const segments: DimensionChain["segments"] = [];
    let cursor = run.offset;
    for (const mod of items) {
      const fromLocal = cursor;
      const toLocal = cursor + mod.size.width;
      const y = 50;
      const from: [number, number, number] = [
        frame.origin[0] + frame.along[0] * fromLocal + frame.outward[0] * (mod.size.depth + 80),
        y,
        frame.origin[1] + frame.along[1] * fromLocal + frame.outward[1] * (mod.size.depth + 80),
      ];
      const to: [number, number, number] = [
        frame.origin[0] + frame.along[0] * toLocal + frame.outward[0] * (mod.size.depth + 80),
        y,
        frame.origin[1] + frame.along[1] * toLocal + frame.outward[1] * (mod.size.depth + 80),
      ];
      segments.push({ from, to, label: `${mod.size.width}`, value: mod.size.width });
      cursor = toLocal;
    }
    chains.push({ id: `dim-${run.id}`, kind: "run", segments });
  }

  // Height chain near north-west corner
  chains.push({
    id: "dim-heights",
    kind: "height",
    segments: [
      {
        from: [80, 0, 80],
        to: [80, PLINTH_HEIGHT + BASE_CARCASS_HEIGHT + COUNTER_THICKNESS, 80],
        label: `${PLINTH_HEIGHT + BASE_CARCASS_HEIGHT + COUNTER_THICKNESS}`,
        value: PLINTH_HEIGHT + BASE_CARCASS_HEIGHT + COUNTER_THICKNESS,
      },
      {
        from: [80, WALL_CABINET_BOTTOM, 80],
        to: [80, WALL_CABINET_BOTTOM + WALL_CABINET_HEIGHT, 80],
        label: `${WALL_CABINET_HEIGHT}`,
        value: WALL_CABINET_HEIGHT,
      },
      {
        from: [80, TOP_CABINET_BOTTOM, 80],
        to: [80, TOP_CABINET_BOTTOM + TOP_CABINET_HEIGHT, 80],
        label: `${TOP_CABINET_HEIGHT}`,
        value: TOP_CABINET_HEIGHT,
      },
      {
        from: [80, 0, 200],
        to: [80, room.height, 200],
        label: `${room.height}`,
        value: room.height,
      },
    ],
  });

  return chains;
};

export const resolveLayout = (
  room: RoomDef = ROOM,
  kitchen: KitchenLayout = KITCHEN,
  lighting: LightingPlan = LIGHTING,
  opts?: { sinkId?: string },
): ResolvedScene => {
  const modules: ResolvedModule[] = [];
  const countertops: BoxSegment[] = [];
  const plinths: BoxSegment[] = [];
  const backsplashes: BoxSegment[] = [];
  const worldCutouts = collectWorldCutouts(kitchen, opts?.sinkId);

  for (const run of kitchen.runs) {
    const base = resolveRunModules(
      run,
      "base",
      run.base,
      PLINTH_HEIGHT,
      opts?.sinkId,
    );
    const upper = resolveRunModules(
      run,
      "upper",
      run.upper ?? [],
      WALL_CABINET_BOTTOM,
      opts?.sinkId,
    );
    const top = resolveRunModules(
      run,
      "top",
      run.top ?? [],
      TOP_CABINET_BOTTOM,
      opts?.sinkId,
    );
    openStackedWallCavities(run, upper, top);
    modules.push(...base, ...upper, ...top);

    // Window collision check (mid + top wall rows)
    for (const mod of [...upper, ...top]) {
      for (const opening of room.openings) {
        if (opening.kind !== "window" || opening.wall !== run.wall) continue;
        const mid =
          (mod.position[0] - wallFrame(run.wall).origin[0]) * wallFrame(run.wall).along[0] +
          (mod.position[2] - wallFrame(run.wall).origin[1]) * wallFrame(run.wall).along[1];
        const half = mod.size.width / 2;
        if (mid + half > opening.x && mid - half < opening.x + opening.width) {
          const topY = mod.position[1] + mod.size.height;
          const winBottom = opening.sillHeight;
          const winTop = opening.sillHeight + opening.height;
          if (mod.position[1] < winTop && topY > winBottom) {
            warn(`Module ${mod.id} overlaps window ${opening.id}`);
          }
        }
      }
    }

    const ctId = run.countertop ?? "cl-chromix-stribrny";
    countertops.push(...buildCountertops(run, base, ctId, worldCutouts));
    plinths.push(...buildPlinth(run, base));
    backsplashes.push(...buildBacksplash(run, base));
  }

  // Overlap check (simple AABB on floor plan for base/tall)
  const floorMods = modules.filter((m) => m.kind === "base" || m.kind === "tall");
  for (let i = 0; i < floorMods.length; i++) {
    for (let j = i + 1; j < floorMods.length; j++) {
      const a = floorMods[i];
      const b = floorMods[j];
      if (a.runId === b.runId) continue;
      const ax0 = a.position[0] - a.size.width / 2;
      const ax1 = a.position[0] + a.size.width / 2;
      // Approximate with depth along both axes - corner overlap is expected for L-shape
      const dist = Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2]);
      if (dist < 50) warn(`Modules ${a.id} and ${b.id} nearly coincide`);
      void ax0;
      void ax1;
    }
  }

  markWallLCornerPosts(modules);
  markBaseLCornerPosts(modules);

  return {
    modules,
    countertops,
    plinths,
    backsplashes,
    fittings: buildFittings(lighting, room, modules),
    walkways: buildWalkways(modules),
    dimensions: buildDimensions(kitchen.runs, modules, room),
  };
};
