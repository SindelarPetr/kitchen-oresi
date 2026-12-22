import { describe, expect, it } from "vitest";
import { UNITS } from "./kitchen";
import {
  CABLE_RESERVE,
  CEILING_LIGHTS,
  INSTALL_POINTS,
  KITCHEN_CIRCUITS,
  installPointOf,
  installSelection,
} from "./installations";
import { pointInFootprint } from "../scene/person/collision";

describe("installations", () => {
  it("uses every id once and finds a point by its selection", () => {
    const ids = INSTALL_POINTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of INSTALL_POINTS) {
      expect(installPointOf(installSelection(p.id))).toBe(p);
      expect(UNITS.some((u) => u.id === installSelection(p.id))).toBe(false);
    }
  });

  it("hangs every ceiling light inside a room", () => {
    for (const { id, at } of CEILING_LIGHTS) {
      expect(pointInFootprint(at[0] / 1000, at[1] / 1000), id).toBe(true);
    }
  });

  it("points indoor outlets into a room", () => {
    for (const p of INSTALL_POINTS) {
      if (!p.facing || p.id === "loggia-outdoor-socket") continue;
      const x = (p.at[0] + p.facing[0] * 200) / 1000;
      const z = (p.at[1] + p.facing[1] * 200) / 1000;
      expect(pointInFootprint(x, z), p.id).toBe(true);
    }
  });

  it("reaches every appliance with the cable left at the feed", () => {
    for (const c of KITCHEN_CIRCUITS) {
      for (const end of c.ends) {
        expect(end.cable, `${c.label}: ${end.label}`).toBeLessThan(CABLE_RESERVE);
      }
    }
  });
});
