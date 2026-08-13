import type { KitchenLayout } from "../../layout/types";
import { BACKSPLASH_HEIGHT } from "../../units";

/**
 * Split-column variant of the double-column kitchen:
 * - Oven column on the west run, flush to the south window wall
 * - Fridge column on the east end of the north run, next to the door / jog
 * - Hob and sink both on the long (west) run — drawers, hob, dishwasher, sink
 *
 * West run still ends at 3015 mm so the corner L-return (915) butts cleanly.
 * North run is corner → drawers → fridge (2100 mm to the jog).
 */
export const SPLIT_COLUMNS: KitchenLayout = {
  runs: [
    {
      id: "west",
      wall: "west",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // South (window): filler · oven · drawers · hob · dishwasher · sink
      // 15+600+600+600+600+600 = 3015
      base: [
        { catalog: "filler-15" },
        {
          catalog: "tall-oven-600",
          hinge: "right",
          fitted: {
            oven: "appliance-oven-600",
            microwave: "appliance-microwave-600",
          },
        },
        { catalog: "base-drawers-600" },
        {
          catalog: "base-hob-600",
          fitted: { hob: "appliance-hob-600" },
        },
        { catalog: "base-dishwasher-600" },
        {
          catalog: "base-sink-600",
          fitted: { sink: "sink-single", tap: "tap-arch" },
        },
      ],
      // Skip filler + oven (615); continue to the north wall (3930) so the
      // L-corner is filled. Hood over the hob bay.
      upper: [
        { catalog: "wall-door-600", gapBefore: 615 },
        {
          catalog: "wall-door-600",
          fitted: { hood: "appliance-hood-600" },
        },
        { catalog: "wall-door-1200" },
        { catalog: "wall-door-600" },
        { catalog: "wall-door-315", hinge: "right" },
      ],
      // Deep tops (560 = column depth). Door run ends at 3370 (3930 − 560) so
      // fronts form a clean L with the north tops; blind corner fill to the wall.
      top: [
        { catalog: "top-deep-600", gapBefore: 615 },
        { catalog: "top-deep-1200" },
        { catalog: "top-deep-955", hinge: "right" },
        { catalog: "top-deep-corner-560" },
      ],
    },
    {
      id: "north",
      wall: "north-kitchen",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // 900 + 600 + 600 = 2100 — fridge flush to the jog / door side
      base: [
        { catalog: "base-corner-900", hinge: "left" },
        { catalog: "base-drawers-600" },
        {
          catalog: "tall-fridge-600",
          // Hinge on the jog / door side when facing the run
          hinge: "right",
        },
      ],
      // Mid-uppers only over corner + drawers; fridge gets a deep top only
      upper: [
        {
          catalog: "wall-door-1200",
          gapBefore: 300,
        },
      ],
      // Deep tops: 560 → 1500 over corner/drawers, then 600 (560 deep) over fridge
      top: [
        { catalog: "top-deep-940", gapBefore: 560 },
        { catalog: "top-deep-600", hinge: "right" },
      ],
    },
  ],
};
