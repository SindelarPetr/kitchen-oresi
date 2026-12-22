import { describe, expect, it } from "vitest";
import { HOB, RUN_WALLS, SINK, UNITS, onFloor, type Unit } from "./kitchen";
import { FIXTURE_OUTLINES } from "./fixtures";
import { ROOM } from "./room";
import { wallFrame } from "./walls";
import { CABINET_TOP } from "./units";
import {
  BACKSPLASH_BOXES,
  CUTOUTS,
  FLOOR_OUTLINES,
  UNIT_OUTLINES,
  WORKTOP_BOXES,
  planRect,
} from "./kitchenGeometry";

const ROWS = ["floor", "wall", "top"] as const;

const rows = (run: Unit["run"], row: (typeof ROWS)[number]) =>
  UNITS.filter(
    (u) => u.run === run && (row === "floor" ? onFloor(u) : u.row === row),
  ).sort((a, b) => a.at - b.at);

const overlap = (
  a: { minX: number; maxX: number; minZ: number; maxZ: number },
  b: { minX: number; maxX: number; minZ: number; maxZ: number },
) =>
  Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX) > 1 &&
  Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ) > 1;

describe("kitchen", () => {
  it("packs every run without gaps and ends inside its wall", () => {
    for (const run of ["west", "north"] as const) {
      for (const row of ROWS) {
        const units = rows(run, row);
        units.slice(1).forEach((u, i) => {
          expect(u.at, u.id).toBe(units[i].at + units[i].width);
        });
        const last = units[units.length - 1];
        expect(last.at + last.width).toBeLessThanOrEqual(
          wallFrame(RUN_WALLS[run]).length,
        );
      }
    }
  });

  it("adds up to the runs in the order", () => {
    for (const row of ROWS) {
      const last = rows("north", row).at(-1)!;
      expect(last.at + last.width).toBe(1968);
    }
    // 650 mm of corner make it 3928
    expect(rows("west", "floor").reduce((sum, u) => sum + u.width, 0) + 650).toBe(3928);
    for (const row of ["wall", "top"] as const) {
      const last = rows("west", row).at(-1)!;
      expect(last.at + last.width).toBe(3928);
    }
  });

  it("fills each unit with its fronts", () => {
    for (const u of UNITS) {
      if (u.fronts.length === 0) continue;
      const sum = u.fronts.reduce((h, f) => h + f.height, 0);
      expect(sum, u.id).toBe(u.height);
    }
  });

  it("ends the top row 4 cm under the ceiling", () => {
    for (const u of UNITS.filter((u) => u.row === "top")) {
      expect(u.bottom + u.height, u.id).toBe(CABINET_TOP);
    }
    expect(ROOM.height - CABINET_TOP).toBe(44);
  });

  it("keeps floor units clear of each other and of the radiators", () => {
    UNIT_OUTLINES.forEach((a, i) => {
      for (const b of UNIT_OUTLINES.slice(i + 1)) {
        expect(overlap(a, b), `${a.id} / ${b.id}`).toBe(false);
      }
    });
    for (const o of FLOOR_OUTLINES) {
      for (const f of FIXTURE_OUTLINES) {
        expect(overlap(o, f), `${o.id} / ${f.id}`).toBe(false);
      }
    }
  });

  it("fits the hob over its oven", () => {
    const unit = UNITS.find((u) => u.fitted === "hob")!;
    expect(HOB.width).toBeLessThanOrEqual(unit.width);
  });

  it("fits the bowl in its cabinet and leaves the cutout open", () => {
    const unit = UNITS.find((u) => u.fitted === "sink")!;
    expect(SINK.width).toBeLessThanOrEqual(unit.width - 60);
    expect(SINK.fromWall + SINK.depth).toBeLessThan(unit.depth);
    const [x, z] = [
      CUTOUTS.west.z + CUTOUTS.west.d / 2,
      ROOM.depth - (CUTOUTS.west.x + CUTOUTS.west.w / 2),
    ];
    for (const r of WORKTOP_BOXES.map(planRect)) {
      expect(x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ).toBe(false);
    }
  });

  it("does not lay worktop or splash pieces over each other", () => {
    for (const boxes of [WORKTOP_BOXES, BACKSPLASH_BOXES]) {
      const rects = boxes.map(planRect);
      rects.forEach((a, i) => {
        for (const b of rects.slice(i + 1)) {
          expect(overlap(a, b), `${a.id} / ${b.id}`).toBe(false);
        }
      });
    }
  });
});
