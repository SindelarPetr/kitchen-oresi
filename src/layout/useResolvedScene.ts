import { useMemo } from "react";
import { ROOM } from "../data/room";
import { getLayout } from "../data/layouts";
import { useKitchen } from "../state/useKitchen";
import { resolveLayout } from "../layout/resolveLayout";

/** Resolved scene for the currently selected layout variant. */
export const useResolvedScene = () => {
  const layoutId = useKitchen((s) => s.layoutId);
  return useMemo(() => resolveLayout(ROOM, getLayout(layoutId)), [layoutId]);
};
