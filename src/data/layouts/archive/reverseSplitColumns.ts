import type { KitchenLayout } from "../../../layout/types";
import { BACKSPLASH_HEIGHT } from "../../../units";

/**
 * Reverse of split-columns:
 * - Fridge column on the west run, flush to the south window wall
 * - Oven column on the east end of the north run, next to the door / jog
 * - Hob on the north run, shifted left toward the corner with a drawer bay
 *   between hob and oven for clearance
 * - Sink / dishwasher on the west run; drawers at the west corner end
 *
 * West run still ends at 3015 mm so the corner L-return (915) butts cleanly.
 * North run is corner → hob → drawers → oven (2100 mm to the jog).
 */
export const REVERSE_SPLIT_COLUMNS: KitchenLayout = {
  runs: [
    {
      id: "west",
      wall: "west",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // South (window): filler · fridge · drawers · sink · dishwasher · drawers
      // 15+600+600+600+600+600 = 3015
      base: [
        { catalog: "filler-15" },
        {
          catalog: "tall-fridge-600",
          // Hinge on the south (wall) side when facing the run
          hinge: "left",
        },
        { catalog: "base-drawers-600" },
        {
          catalog: "base-sink-600",
          fitted: { sink: "sink-single", tap: "tap-arch" },
        },
        { catalog: "base-dishwasher-600" },
        { catalog: "base-drawers-600" },
      ],
      // No mid-upper over fridge — only deep top (560 = fridge depth).
      // Skip filler + fridge (615) for mid row; continue to the north wall.
      // End bay stops 50 mm short of the north wall for the L corner post.
      upper: [
        { catalog: "wall-door-1200", gapBefore: 615 },
        { catalog: "wall-door-1200" },
        { catalog: "wall-door-600" },
        { catalog: "wall-door-265", hinge: "right" },
      ],
      // Deep tops (560 = column depth). Door run ends at 3370 (3930 − 560) so
      // fronts form a clean L with the north tops; blind corner fill to the wall.
      top: [
        { catalog: "top-deep-600", gapBefore: 15 },
        { catalog: "top-deep-1200" },
        { catalog: "top-deep-900" },
        { catalog: "top-deep-655", hinge: "right" },
        { catalog: "top-deep-corner-560" },
      ],
    },
    {
      id: "north",
      wall: "north-kitchen",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // 600 + 600 + 300 + 600 = 2100 — hob left of a 300 bay; oven still at the jog
      base: [
        { catalog: "base-corner-600", hinge: "left" },
        {
          catalog: "base-hob-600",
          fitted: { hob: "appliance-hob-600" },
        },
        { catalog: "base-drawers-300" },
        {
          catalog: "tall-oven-600",
          hinge: "left",
          fitted: {
            oven: "appliance-oven-600",
            microwave: "appliance-microwave-600",
          },
        },
      ],
      // 300 + 900 + 300 = 1500 — skip west-wall depth, cover to the oven;
      // hood right-aligned on the 900 sits over the hob (600–1200).
      upper: [
        {
          catalog: "wall-door-900",
          gapBefore: 300,
          fitted: { hood: "appliance-hood-600" },
        },
        { catalog: "wall-door-300", hinge: "right" },
      ],
      // Deep tops: 560 → 1500, butts the oven column with no gap
      top: [{ catalog: "top-deep-940", gapBefore: 560 }],
    },
  ],
};
