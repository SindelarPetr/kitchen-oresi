import { WALL_HEIGHTS, type WallHeightId } from "../model/wallHeight";
import { useKitchen } from "../state/useKitchen";
import { Segmented } from "./Segmented";

const OPTIONS = (Object.keys(WALL_HEIGHTS) as WallHeightId[]).map((id) => ({
  id,
  label: WALL_HEIGHTS[id].label,
}));

export const WallHeightControl = () => {
  const walls = useKitchen((s) => s.walls);
  const setWalls = useKitchen((s) => s.setWalls);
  return <Segmented label="Wall height" options={OPTIONS} value={walls} onChange={setWalls} />;
};
