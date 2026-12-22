import type { WallId } from "../../model/types";
import { wallTopOf } from "../../model/wallHeight";
import { useKitchen } from "../../state/useKitchen";

/** Visible top edge of a wall in the scene, mm above the floor. */
export const useWallTop = (wall: WallId): number =>
  useKitchen((s) => wallTopOf(wall, s.walls, s.show.wallUnits));
