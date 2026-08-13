import type { KitchenLayout } from "../../layout/types";
import { BACKSPLASH_HEIGHT } from "../../units";

/**
 * L-shaped kitchen from plan `rozmery-v-byte`:
 * - West run along the 3930 mm west wall (tall oven + fridge, sink near corner)
 * - North-kitchen run along the bathroom wall (corner → drawers → hob)
 *
 * Corner: 900 mm L-unit on the north wall at the west return so the
 * backsplash and worktop continue around the corner on the short side.
 * Wall/top rows meet at the corner (west to the north wall; north offset
 * by wall-cabinet depth) with no gap.
 *
 * Upper cabinets are two stacked rows to a 2500 mm ceiling:
 * mid wall units above the splash, top units under the ceiling.
 */
export const DOUBLE_COLUMN: KitchenLayout = {
  runs: [
    {
      id: "west",
      wall: "west",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // Ends at 3015 — butts the corner L-return (3930 − 915)
      // South (window): filler · fridge · oven · drawers · sink · dishwasher
      // Sink centre at 2115 = centre of the wall-door-1200 above it.
      base: [
        { catalog: "filler-15" },
        {
          catalog: "tall-fridge-600",
          // Hinge on the south (wall) side when facing the run
          hinge: "left",
        },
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
          catalog: "base-sink-600",
          fitted: { sink: "sink-single", tap: "tap-arch" },
        },
        { catalog: "base-dishwasher-600" },
      ],
      // No mid-upper over fridge — only a deep top (560 = fridge depth).
      // Skip filler + fridge + oven (1215) for mid row; middle 1200 on the sink.
      upper: [
        { catalog: "wall-door-300", gapBefore: 1215 },
        { catalog: "wall-door-1200" },
        { catalog: "wall-door-900", hinge: "right" },
      ],
      top: [
        { catalog: "top-deep-600", gapBefore: 15 },
        { catalog: "top-door-300", gapBefore: 600 },
        { catalog: "top-door-1200" },
        { catalog: "top-door-900", hinge: "right" },
      ],
    },
    {
      id: "north",
      wall: "north-kitchen",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // 900 + 600 + 585 = 2085 — flush with the outer face of the jog wall
      // (interior 1970 + 115 mm wall) next to the door
      base: [
        { catalog: "base-corner-900", hinge: "left" },
        {
          catalog: "base-hob-600",
          fitted: { hob: "appliance-hob-600" },
        },
        { catalog: "base-drawers-585" },
      ],
      // 300 + 1200 + 585 = 2085 — offset ≈ west wall-cabinet depth so the two
      // runs only kiss at a corner; end unit reaches the jog outer face
      upper: [
        {
          catalog: "wall-door-1200",
          gapBefore: 300,
          fitted: { hood: "appliance-hood-600" },
        },
        { catalog: "wall-door-585", hinge: "right" },
      ],
      top: [
        { catalog: "top-door-1200", gapBefore: 300 },
        { catalog: "top-door-585", hinge: "right" },
      ],
    },
  ],
};
