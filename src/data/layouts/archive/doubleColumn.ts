import type { KitchenLayout } from "../../../layout/types";
import { BACKSPLASH_HEIGHT, WALL_L_OFFSET } from "../../../units";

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
      // End bay runs on to the north wall (3930) so the stack turns the corner.
      upper: [
        { catalog: "wall-door-300", gapBefore: 1215 },
        { catalog: "wall-door-1200" },
        { catalog: "wall-door-900", hinge: "right" },
        { catalog: "wall-door-315", hinge: "right" },
      ],
      top: [
        { catalog: "top-deep-600", gapBefore: 15 },
        { catalog: "top-door-300", gapBefore: 600 },
        { catalog: "top-door-1200" },
        { catalog: "top-door-900", hinge: "right" },
        { catalog: "top-door-315", hinge: "right" },
      ],
    },
    {
      id: "north",
      wall: "north-kitchen",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // 1050 + 600 + 435 = 2085 — hob shifted 150 mm toward the jog
      // (interior 1970 + 115 mm wall) next to the door
      base: [
        { catalog: "base-corner-1050", hinge: "left" },
        {
          catalog: "base-hob-600",
          fitted: { hob: "appliance-hob-600" },
        },
        { catalog: "base-drawers-435" },
      ],
      // Start clear of the west run's door plane (320 carcass + 18 front); the
      // corner post is inset into both fronts. 350+1300+435 = 2085, so the hood
      // stays right-aligned over the hob.
      upper: [
        {
          catalog: "wall-door-1300",
          gapBefore: WALL_L_OFFSET,
          fitted: { hood: "appliance-hood-600" },
        },
        { catalog: "wall-door-435", hinge: "right" },
      ],
      top: [
        { catalog: "top-door-1300", gapBefore: WALL_L_OFFSET },
        { catalog: "top-door-435", hinge: "right" },
      ],
    },
  ],
};
