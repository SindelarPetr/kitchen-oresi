import { MathUtils } from "three";
import { canStand, setFurnished, slide } from "./collision";
import { START, findPath, freeFloorNear, type FloorPoint } from "./path";

const WALK_SPEED = 1.35;
const RUN_SPEED = 2.9;
/** Turning rate, 1/s. */
const TURN = 9;
const ARRIVED = 0.03;

/**
 * The person's live state, in metres and radians. It changes every frame, so
 * it lives outside React; components read it in `useFrame`.
 */
export const person = {
  x: START[0],
  z: START[1],
  /** 0 looks south (+z), positive turns towards the east. */
  heading: -Math.PI * 0.6,
  speed: 0,
  path: [] as FloorPoint[],
  running: false,
};

/** Places the "Send to" buttons lead to. */
export const ROOM_SPOTS: Array<{ id: string; label: string; at: FloorPoint }> = [
  { id: "sink", label: "Sink", at: [0.95, 2] },
  { id: "hob", label: "Hob", at: [1.35, 1.5] },
  { id: "living", label: "Living room", at: [3.2, 2.85] },
  { id: "desk", label: "Desk", at: [4.1, 1.15] },
  { id: "hall", label: "Hall", at: [2.6, -1.6] },
  { id: "entrance", label: "Entrance", at: [-0.05, -5.2] },
  { id: "bathroom", label: "Bathroom", at: [1.3, -1.2] },
  { id: "shower", label: "Shower", at: [1.4, -2.2] },
  { id: "bedroom", label: "Bedroom", at: [5.3, -2.8] },
  { id: "loggia", label: "Loggia", at: [6.6, 3.8] },
];

/** Walks to the reachable floor closest to [x, z]; false when there is none. */
export const walkTo = (x: number, z: number, running = false): boolean => {
  const path = findPath([person.x, person.z], [x, z]);
  if (!path) return false;
  person.path = path;
  person.running = running;
  return true;
};

/** Furniture came or went: whoever stood in its place steps aside. */
export const furnish = (on: boolean) => {
  setFurnished(on);
  person.path = [];
  if (!canStand(person.x, person.z)) {
    [person.x, person.z] = freeFloorNear(person.x, person.z);
  }
};

export const personNear = (x: number, z: number, distance: number): boolean =>
  Math.hypot(person.x - x, person.z - z) < distance;

const angleTo = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));

/**
 * Advances the person by `dt` seconds. `steer` is the direction held on the
 * keyboard (world x, z); it takes over from a walk to a clicked spot.
 */
export const stepPerson = (
  dt: number,
  steer: { x: number; z: number; run: boolean } | null,
) => {
  let dirX = 0;
  let dirZ = 0;
  let remaining = Infinity;
  let run = person.running;

  if (steer) {
    person.path = [];
    const length = Math.hypot(steer.x, steer.z) || 1;
    dirX = steer.x / length;
    dirZ = steer.z / length;
    run = steer.run;
  } else {
    while (person.path.length > 0) {
      const [tx, tz] = person.path[0];
      const distance = Math.hypot(tx - person.x, tz - person.z);
      if (distance > ARRIVED) {
        dirX = (tx - person.x) / distance;
        dirZ = (tz - person.z) / distance;
        remaining = distance;
        break;
      }
      person.path.shift();
    }
  }

  const moving = dirX !== 0 || dirZ !== 0;
  let target = 0;
  if (moving) {
    const turn = angleTo(person.heading, Math.atan2(dirX, dirZ));
    person.heading += turn * (1 - Math.exp(-TURN * dt));
    target = run ? RUN_SPEED : WALK_SPEED;
    // Turn on the spot first when the way leads backwards
    target *= MathUtils.clamp(1.4 - Math.abs(turn) * 0.9, 0.12, 1);
    if (person.path.length === 1) target = Math.min(target, 0.35 + remaining * 3.5);
  }
  person.speed = MathUtils.damp(person.speed, target, moving ? 8 : 14, dt);
  if (!moving) {
    if (person.speed < 0.02) person.speed = 0;
    return;
  }

  const step = Math.min(person.speed * dt, remaining);
  const to = { x: person.x + dirX * step, z: person.z + dirZ * step };
  // A found path is already clear of everything
  const next = steer ? slide(person, to) : to;
  if (steer && step > 0) {
    const moved = Math.hypot(next.x - person.x, next.z - person.z);
    // Pushing against a wall: no walking on the spot
    if (moved < step * 0.2) person.speed = 0;
  }
  person.x = next.x;
  person.z = next.z;
};
