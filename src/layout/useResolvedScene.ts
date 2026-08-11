import { useMemo } from "react";
import { KITCHEN } from "../data/kitchen";
import { ROOM } from "../data/room";
import { resolveLayout } from "../layout/resolveLayout";

/** Fresh resolved scene from the hardcoded data files. */
export const useResolvedScene = () =>
  useMemo(() => resolveLayout(), [KITCHEN, ROOM]);
