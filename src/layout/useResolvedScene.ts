import { useMemo } from "react";
import { ROOM } from "../data/room";
import { LIGHTING } from "../data/lighting";
import { getLayout } from "../data/layouts";
import { useKitchen } from "../state/useKitchen";
import { resolveLayout } from "../layout/resolveLayout";

/** Resolved scene for the currently selected layout variant. */
export const useResolvedScene = () => {
  const layoutId = useKitchen((s) => s.layoutId);
  const sinkId = useKitchen((s) => s.sinkId);
  const layout = getLayout(layoutId);
  return useMemo(
    () => resolveLayout(ROOM, layout, LIGHTING, { sinkId }),
    [layout, sinkId],
  );
};
