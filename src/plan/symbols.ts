import type { InstallKind } from "../model/installations";

/** Line symbols in a 24 × 24 box, shared by the 3D markers and the 2D plan. */
export const SYMBOLS: Record<InstallKind, string> = {
  light: "M12 5a7 7 0 1 0 .01 0M7.1 7.1l9.8 9.8M16.9 7.1l-9.8 9.8",
  switch: "M9 12.5a3 3 0 1 0 .01 0M11 13.2 16.5 5.5l2.5 1.8",
  socket: "M5.5 9.5a6.5 6.5 0 0 0 13 0M5.5 9.5h13M12 16v4",
  data: "M5 6.5h14v9.5H5zM9 19.5h6",
  power: "M13.5 4 7.5 13h4.5l-1.5 7 6-9.5H12z",
  water: "M12 4.5c3 3.8 5 6.3 5 9a5 5 0 0 1-10 0c0-2.700 2-5.200 5-9z",
  vent: "M5 9c2.300-2 4.700-2 7 0s4.700 2 7 0M5 15c2.300-2 4.700-2 7 0s4.700 2 7 0",
  board: "M6.500 5h11v14h-11zM9.500 9h5M9.500 12h5M9.500 15h5",
  safety: "M12 4.500l6 2.300v4.700c0 3.800-2.500 6.300-6 8-3.500-1.700-6-4.200-6-8V6.800z",
};
