import type { KitchenLayout } from "../../layout/types";
import { BACKSPLASH_HEIGHT } from "../../units";

/**
 * Same L-shape and room as the double-column variant, but only the fridge
 * stays a tall column: the oven moves under the hob on the short run and the
 * microwave into an under-worktop housing. The freed column width goes into an
 * 800 mm sink bay (double bowl) plus wall / top cabinets over the worktop run.
 *
 * West run totals 3015 mm as before, so the corner L-return (915) still butts
 * it cleanly. North run totals 2085 mm to the outer face of the jog wall.
 */
export const SINGLE_COLUMN: KitchenLayout = {
  runs: [
    {
      id: "west",
      wall: "west",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // South → corner: filler · fridge · microwave · drawers · sink 800 · DW
      // Sink centre at 2015; wall-door-1200 above is centred on it.
      // 15+600+600+400+800+600 = 3015
      base: [
        { catalog: "filler-15" },
        {
          catalog: "tall-fridge-600",
          // Hinge on the south (wall) side when facing the run
          hinge: "left",
        },
        {
          catalog: "base-microwave-600",
          fitted: { microwave: "appliance-microwave-600" },
        },
        { catalog: "base-drawers-400" },
        {
          catalog: "base-sink-800",
          fitted: { sink: "sink-double", tap: "tap-arch" },
        },
        { catalog: "base-dishwasher-600" },
      ],
      // No mid-upper over fridge — only a deep top (560 = fridge depth).
      // Skip filler + fridge (615) for mid row; 1200 centred on the sink.
      upper: [
        { catalog: "wall-door-800", gapBefore: 615 },
        { catalog: "wall-door-1200" },
        { catalog: "wall-door-600" },
        { catalog: "wall-door-400", hinge: "right" },
      ],
      top: [
        { catalog: "top-deep-600", gapBefore: 15 },
        { catalog: "top-door-800" },
        { catalog: "top-door-1200" },
        { catalog: "top-door-600" },
        { catalog: "top-door-400", hinge: "right" },
      ],
    },
    {
      id: "north",
      wall: "north-kitchen",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // 900 + 600 + 585 = 2085; hob sits over the oven in the middle unit
      base: [
        { catalog: "base-corner-900", hinge: "left" },
        {
          catalog: "base-oven-hob-600",
          fitted: { hob: "appliance-hob-600", oven: "appliance-oven-600" },
        },
        { catalog: "base-drawers-585" },
      ],
      // Offset ≈ west wall-cabinet depth so the two runs only kiss at a corner.
      // East end: full-height open wood corner shelf (no top door above it).
      upper: [
        {
          catalog: "wall-door-1200",
          gapBefore: 300,
          fitted: { hood: "appliance-hood-600" },
        },
        {
          catalog: "wall-open-corner-585",
          finish: "dc-wood-point-dub-true-nature",
        },
      ],
      top: [{ catalog: "top-door-1200", gapBefore: 300 }],
    },
  ],
};
