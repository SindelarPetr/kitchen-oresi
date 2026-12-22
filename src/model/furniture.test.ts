import { describe, expect, it } from "vitest";
import { FIXTURES, FIXTURE_OUTLINES } from "./fixtures";
import {
  FURNISHED_WALKWAYS,
  FURNITURE,
  FURNITURE_OUTLINES,
  LOGGIA_EGG_FRONT,
  WARDROBE_MIRROR,
  furnitureRects,
} from "./furniture";
import { FLOOR_OUTLINES, type PlanRect } from "./kitchenGeometry";
import { CEILING_LIGHTS } from "./installations";
import { LOGGIA_FOOTPRINT } from "./loggia";
import { ROOM } from "./room";
import { TABLE } from "./tables";

type Area = Omit<PlanRect, "id">;

const overlap = (a: Area, b: Area) =>
  a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;

const outlinesOf = (id: string) => furnitureRects(FURNITURE.find((f) => f.id === id)!);
const outlinesIn = (room: string) => FURNITURE.filter((f) => f.room === room).flatMap(furnitureRects);

describe("furniture in the living room", () => {
  it("stands inside the room", () => {
    for (const r of outlinesIn("living")) {
      expect(r.minX, r.id).toBeGreaterThanOrEqual(0);
      expect(r.maxX, r.id).toBeLessThanOrEqual(ROOM.width);
      expect(r.minZ, r.id).toBeGreaterThanOrEqual(0);
      expect(r.maxZ, r.id).toBeLessThanOrEqual(ROOM.depth);
    }
  });

  it("touches no cabinet, radiator or other piece", () => {
    for (const r of FURNITURE_OUTLINES) {
      for (const other of [...FLOOR_OUTLINES, ...FIXTURE_OUTLINES]) {
        expect(overlap(r, other), `${r.id} and ${other.id}`).toBe(false);
      }
    }
    const pairs = [
      ["sofa", "desk"],
      ["sofa", "chair"],
      ["sofa", "table"],
      ["table", "desk"],
      ["table", "chair"],
    ];
    for (const [a, b] of pairs) {
      for (const part of outlinesOf(a)) {
        for (const other of outlinesOf(b)) {
          expect(overlap(part, other), `${part.id} and ${other.id}`).toBe(false);
        }
      }
    }
  });

  it("puts the desk over the sockets on the north wall", () => {
    const [desk] = outlinesOf("desk");
    const [x] = FIXTURES.find((f) => f.id === "living-row")!.at;
    expect(x).toBeGreaterThan(desk.minX);
    expect(x).toBeLessThan(desk.maxX);
  });

  it("stands the sofa along the south wall, its short side towards the kitchen", () => {
    const [long, short] = outlinesOf("sofa");
    const radiator = FIXTURE_OUTLINES.find((o) => o.id === "living-radiator")!;
    expect(short.minX).toBe(long.minX);
    expect(short.maxZ).toBe(long.minZ);
    // Air for the radiator behind its back
    expect(radiator.minZ - long.maxZ).toBeGreaterThanOrEqual(80);
    for (const part of outlinesOf("table")) expect(part.minX, part.id).toBeGreaterThan(short.maxX);
  });

  it("puts the table near the living room light", () => {
    const [x, z] = CEILING_LIGHTS.find((l) => l.id === "light-living")!.at;
    expect(Math.hypot(x - TABLE.at[0], z - TABLE.at[1])).toBeLessThan(400);
  });

  it("leaves room to pull out the chair by the glazing", () => {
    const convector = FIXTURE_OUTLINES.find((o) => o.id === "living-convector")!;
    const east = Math.max(...outlinesOf("table").map((r) => r.maxX));
    expect(convector.minX - east).toBeGreaterThanOrEqual(350);
  });

  it("leaves both room doors free to open", () => {
    const hallDoor: Area = { minX: 2100, maxX: 2900, minZ: 0, maxZ: 800 };
    const glassDoor: Area = { minX: 4850, maxX: 5650, minZ: 3470, maxZ: 4270 };
    for (const r of FURNITURE_OUTLINES) {
      expect(overlap(r, hallDoor), r.id).toBe(false);
      expect(overlap(r, glassDoor), r.id).toBe(false);
    }
  });

  it("leaves a way past every piece", () => {
    for (const { id, width } of FURNISHED_WALKWAYS) {
      expect(width, id).toBeGreaterThanOrEqual(600);
    }
  });
});

describe("furniture on the loggia", () => {
  const xs = LOGGIA_FOOTPRINT.map(([x]) => x);
  const zs = LOGGIA_FOOTPRINT.map(([, z]) => z);

  it("stands between the glazing and the parapet", () => {
    for (const r of outlinesIn("loggia")) {
      expect(r.minX, r.id).toBeGreaterThanOrEqual(Math.min(...xs));
      expect(r.maxX, r.id).toBeLessThanOrEqual(Math.max(...xs));
      expect(r.minZ, r.id).toBeGreaterThanOrEqual(Math.min(...zs));
      expect(r.maxZ, r.id).toBeLessThanOrEqual(Math.max(...zs));
    }
  });

  it("has no two pieces in one place", () => {
    const all = outlinesIn("loggia");
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) expect(overlap(a, b), `${a.id} and ${b.id}`).toBe(false);
    });
  });

  it("leaves the floor in front of the door free", () => {
    const door: Area = { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: 3470, maxZ: 4270 };
    for (const r of outlinesIn("loggia")) expect(overlap(r, door), r.id).toBe(false);
  });

  it("leaves room for legs on both sides of the table", () => {
    const [table] = outlinesOf("loggia-table");
    const [chair] = outlinesOf("loggia-chair");
    expect(table.minZ - LOGGIA_EGG_FRONT).toBeGreaterThanOrEqual(300);
    expect(chair.minZ - table.maxZ).toBeGreaterThanOrEqual(200);
  });
});

describe("cabinet in the hall", () => {
  const [cabinet] = outlinesOf("hall-cabinet");
  const niche = { minX: 3075, maxX: 3675, minZ: -2035, maxZ: -115 };

  it("fills the niche across from the bathroom and stays inside it", () => {
    expect([cabinet.minZ, cabinet.maxZ, cabinet.maxX]).toEqual([niche.minZ, niche.maxZ, niche.maxX]);
    expect(cabinet.minX).toBeGreaterThan(niche.minX);
  });

  it("leaves the light switch on the niche's side wall free", () => {
    const [x] = FIXTURES.find((f) => f.id === "hall-living-switch")!.at;
    const halfFrame = 40;
    expect(cabinet.minX - (x + halfFrame)).toBeGreaterThanOrEqual(25);
  });
});

describe("furniture in the bedroom", () => {
  const { footprint } = ROOM.rooms.find((r) => r.id === "bedroom")!;
  const xs = footprint.map(([x]) => x);
  const zs = footprint.map(([, z]) => z);
  const [minX, maxX, minZ, maxZ] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];

  it("stands inside the room", () => {
    /** Not part of the room: the hall reaches into its south-west corner. */
    const hallCorner: Area = { minX, maxX: 3790, minZ: -2150, maxZ };
    for (const r of outlinesIn("bedroom")) {
      expect(r.minX, r.id).toBeGreaterThanOrEqual(minX);
      expect(r.maxX, r.id).toBeLessThanOrEqual(maxX);
      expect(r.minZ, r.id).toBeGreaterThanOrEqual(minZ);
      expect(r.maxZ, r.id).toBeLessThanOrEqual(maxZ);
      expect(overlap(r, hallCorner), r.id).toBe(false);
    }
  });

  it("has no two pieces in one place", () => {
    const all = outlinesIn("bedroom");
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) expect(overlap(a, b), `${a.id} and ${b.id}`).toBe(false);
    });
  });

  it("fills the north wall with the wardrobe", () => {
    const [wardrobe] = outlinesOf("wardrobe");
    expect([wardrobe.minX, wardrobe.maxX, wardrobe.minZ]).toEqual([minX, maxX, minZ]);
  });

  it("shows a whole person standing between the bed and the window", () => {
    const wardrobe = FURNITURE.find((f) => f.id === "wardrobe")!;
    const [bed] = outlinesOf("bed");
    const { xs, width } = WARDROBE_MIRROR;
    const radiator = FIXTURE_OUTLINES.find((o) => o.id === "bedroom-radiator")!;
    const middle = (bed.maxX + radiator.minX) / 2;
    // A mirror has to be half as wide as what it shows; this leaves room to move
    const shoulders = 600;
    expect(wardrobe.at[0] + Math.min(...xs) - width / 2).toBeLessThan(middle - shoulders / 2);
    expect(wardrobe.at[0] + Math.max(...xs) + width / 2).toBeGreaterThan(middle + shoulders / 2);
  });

  it("leaves the room door free to open", () => {
    const door: Area = { minX, maxX: minX + 800, minZ: -3100, maxZ: -2300 };
    for (const r of outlinesIn("bedroom")) expect(overlap(r, door), r.id).toBe(false);
  });

  it("keeps the sockets beside the bed in reach", () => {
    // Half widths of a triple and a double socket
    const sockets = { "bedroom-socket-west": 107, "bedroom-socket-east": 71 };
    for (const [id, half] of Object.entries(sockets)) {
      const [x] = FIXTURES.find((f) => f.id === id)!.at;
      for (const r of [...outlinesOf("nightstands"), ...outlinesOf("bed")]) {
        const covered = Math.min(r.maxX, x + half) - Math.max(r.minX, x - half);
        expect(covered, `${r.id} over ${id}`).toBeLessThan(10);
      }
    }
  });
});
