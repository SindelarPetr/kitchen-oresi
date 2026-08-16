import { describe, expect, it } from "vitest";
import {
  analyzeAllLayouts,
  analyzeLayout,
  doorLeavesForSpan,
  formatReport,
  packRow,
} from "./cabinetDimensions";
import { SINGLE_COLUMN } from "../data/layouts/singleColumn";
import { CORNER_DOOR_POST, FRONT_GAP } from "../units";
import type { KitchenLayout } from "./types";

describe("cabinetDimensions", () => {
  it("packs single-column north upper without carcass overlap", () => {
    const north = SINGLE_COLUMN.runs.find((r) => r.id === "north")!;
    const { spans, issues } = packRow(north, "upper");
    expect(issues).toHaveLength(0);
    expect(spans.map((s) => s.catalogId)).toEqual([
      "wall-door-650",
      "wall-door-600",
      "wall-door-435",
    ]);
    expect(spans[0].start).toBe(350 + CORNER_DOOR_POST);
    expect(spans[spans.length - 1].end).toBe(2085);
  });

  it("keeps FRONT_GAP between abutting door leaves", () => {
    const north = SINGLE_COLUMN.runs.find((r) => r.id === "north")!;
    const { spans } = packRow(north, "upper");
    const doors = spans.flatMap(doorLeavesForSpan);
    for (let i = 1; i < doors.length; i++) {
      const gap = doors[i].start - doors[i - 1].end;
      expect(gap).toBeGreaterThanOrEqual(FRONT_GAP - 0.5);
    }
  });

  it("reserves the corner door post before the first north upper", () => {
    const report = analyzeLayout(SINGLE_COLUMN, "single-column");
    const upper = report.rows.find((r) => r.runId === "north" && r.row === "upper");
    // West mid-wall stops short of the L — post sits in the north leading gap
    expect(upper?.cornerPost).toEqual({
      start: 350,
      end: 350 + CORNER_DOOR_POST,
    });
    for (const door of upper?.doors ?? []) {
      expect(door.start).toBeGreaterThanOrEqual(350 + CORNER_DOOR_POST);
    }
  });

  it("flags carcass overlap when widths collide", () => {
    const bad: KitchenLayout = {
      runs: [
        {
          id: "north",
          wall: "north-kitchen",
          offset: 0,
          base: [
            { catalog: "base-drawers-435" },
            // Negative gap is not supported — simulate overlap via bogus catalog width
            // by placing a unit that starts inside the previous one:
            { catalog: "base-drawers-435", gapBefore: -200 },
          ],
        },
      ],
    };
    // gapBefore negative shifts cursor back → overlap
    const { issues } = packRow(bad.runs[0], "base");
    expect(issues.some((i) => i.code === "carcass-overlap")).toBe(true);
  });

  it("flags a missing corner-post gap on north upper", () => {
    const bad: KitchenLayout = {
      runs: [
        {
          id: "west",
          wall: "west",
          offset: 0,
          base: [{ catalog: "base-dishwasher-610" }],
          upper: [{ catalog: "wall-door-900", gapBefore: 615 }],
        },
        {
          id: "north",
          wall: "north-kitchen",
          offset: 0,
          base: [{ catalog: "base-corner-1050" }],
          upper: [{ catalog: "wall-door-700", gapBefore: 20 }], // shorter than post
        },
      ],
    };
    const report = analyzeLayout(bad, "missing-post");
    expect(
      report.issues.some(
        (i) => i.code === "corner-post-gap" && i.severity === "error",
      ),
    ).toBe(true);
  });

  it("passes every registered layout with no errors", () => {
    const reports = analyzeAllLayouts();
    const failed = reports.filter((r) => !r.ok);
    if (failed.length) {
      console.error(failed.map(formatReport).join("\n\n"));
    }
    expect(failed.map((r) => r.layoutId)).toEqual([]);
  });
});
