import { describe, expect, it } from "vitest";
import { ROOM_SPOTS } from "./motion";
import { canStand, slide } from "./collision";
import { START, findPath, type FloorPoint } from "./path";

const walks = (from: FloorPoint, legs: FloorPoint[]) => {
  let [x, z] = from;
  for (const [tx, tz] of legs) {
    const steps = Math.ceil(Math.hypot(tx - x, tz - z) / 0.05);
    for (let i = 1; i <= steps; i++) {
      const px = x + ((tx - x) * i) / steps;
      const pz = z + ((tz - z) * i) / steps;
      if (!canStand(px, pz)) return false;
    }
    [x, z] = [tx, tz];
  }
  return true;
};

describe("walking through the flat", () => {
  it("starts on free floor", () => {
    expect(canStand(...START)).toBe(true);
  });

  it("reaches every room and comes back without touching anything", () => {
    for (const { id, at } of ROOM_SPOTS) {
      const there = findPath(START, at);
      expect(there, id).not.toBeNull();
      const end = there!.at(-1)!;
      expect(Math.hypot(end[0] - at[0], end[1] - at[1]), id).toBeLessThan(0.15);
      expect(walks(START, there!), id).toBe(true);
      expect(walks(end, findPath(end, START)!), id).toBe(true);
    }
  });

  it("stops in front of a cabinet when the cabinet is the target", () => {
    const end = findPath(START, [0.6, 2])!.at(-1)!;
    expect(end[0]).toBeGreaterThan(0.6);
    expect(end[0]).toBeLessThan(1);
  });

  it("goes to the loggia through its door, not through the glazing", () => {
    // Between the parapet and the armchair, north of the door
    const legs = findPath(START, [6.9, 2.2])!;
    const firstOutside = legs.findIndex(([x]) => x > 5.85);
    expect(legs.at(-1)![1]).toBeLessThan(2.4);
    expect(legs[firstOutside][1]).toBeGreaterThan(3.3);
    expect(walks(START, legs)).toBe(true);
    expect(canStand(5.75, 1)).toBe(false);
    expect(canStand(7.4, 2)).toBe(false);
  });

  it("ignores places outside the flat", () => {
    expect(findPath(START, [-3, 3])).toBeNull();
    expect(findPath(START, [3, 7])).toBeNull();
  });

  it("slides along a wall instead of stopping", () => {
    const next = slide({ x: 4.5, z: 4.2 }, { x: 4.55, z: 4.35 });
    expect(next).toEqual({ x: 4.55, z: 4.2 });
  });
});
