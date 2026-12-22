import { describe, expect, it } from "vitest";
import { ROOM } from "./room";
import { WALL_UNIT_BOTTOM } from "./units";
import { wallTopOf } from "./wallHeight";

describe("wall height", () => {
  it("lowers plain walls and keeps walls with cabinets full", () => {
    expect(wallTopOf("east", "half")).toBe(ROOM.height / 2);
    expect(wallTopOf("bed-east", "low")).toBeCloseTo(ROOM.height / 3);
    expect(wallTopOf("west", "low")).toBe(ROOM.height);
    expect(wallTopOf("north-kitchen", "half")).toBe(ROOM.height);
  });

  it("lowers the kitchen walls to the splash once the wall cabinets are hidden", () => {
    expect(wallTopOf("west", "low", false)).toBe(WALL_UNIT_BOTTOM);
    expect(wallTopOf("west", "full", false)).toBe(ROOM.height);
  });

  it("leaves every wall full by choice", () => {
    for (const { id } of ROOM.walls) expect(wallTopOf(id, "full")).toBe(ROOM.height);
  });
});
