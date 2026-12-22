import { describe, expect, it } from "vitest";
import { wallFrame } from "./walls";
import { canStand, pointInFootprint } from "../scene/person/collision";
import { CUT_ROW, FIXTURE_OUTLINES, FIXTURES, TILE_FACES, TILE_ROW } from "./fixtures";
import { ROOM } from "./room";

const BATH_BACK = 145;

describe("fixtures", () => {
  it("sit on their wall, within its length", () => {
    for (const f of FIXTURES) {
      const { origin, along, outward, length, thickness } = wallFrame(f.wall);
      const dx = f.at[0] - origin[0];
      const dz = f.at[1] - origin[1];
      const run = dx * along[0] + dz * along[1];
      const gap = dx * outward[0] + dz * outward[1];
      expect(run, f.id).toBeGreaterThan(0);
      expect(run, f.id).toBeLessThan(length);
      if (f.back) {
        expect(gap, f.id).toBe(-thickness);
        continue;
      }
      // On the face, on the bathroom false wall, or 30 mm off the glazing
      expect([0, 30, BATH_BACK], f.id).toContain(gap);
    }
  });

  it("stand inside a room", () => {
    for (const o of FIXTURE_OUTLINES) {
      for (const x of [o.minX + 5, o.maxX - 5]) {
        for (const z of [o.minZ + 5, o.maxZ - 5]) {
          expect(pointInFootprint(x / 1000, z / 1000), o.id).toBe(true);
        }
      }
    }
  });

  it("face the bathroom with every tiled surface", () => {
    for (const { id, from, to } of TILE_FACES) {
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const x = (from[0] + to[0]) / 2 - ((to[1] - from[1]) / length) * 20;
      const z = (from[1] + to[1]) / 2 + ((to[0] - from[0]) / length) * 20;
      expect(pointInFootprint(x / 1000, z / 1000), id).toBe(true);
    }
  });

  it("tile the bathroom to the top, with only the row at the floor cut", () => {
    for (const { id, bottom, top } of TILE_FACES) {
      expect((top - CUT_ROW) % TILE_ROW, id).toBe(0);
      if (id !== "false-wall") expect(top, id).toBe(ROOM.height);
      if (id === "west") expect((bottom - CUT_ROW) % TILE_ROW, id).toBe(0);
    }
  });

  it("leave a way from the bathroom door to the shower and the washer", () => {
    const path: Array<[number, number]> = [
      [2.2, -1.35],
      [1.9, -1.35],
      [1.3, -1.35],
      [1.3, -2.2],
      [1.3, -0.9],
      [1.3, 0.1],
    ];
    for (const [x, z] of path) {
      expect(canStand(x, z), `${x}, ${z}`).toBe(true);
    }
  });
});
