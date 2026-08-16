import type { KitchenLayout } from "../../layout/types";
import { BACKSPLASH_HEIGHT, BASE_L_OFFSET, WALL_L_OFFSET } from "../../units";

/**
 * Single-column L kitchen. Wall stack clears WALL_L_OFFSET; base drawers clear
 * the deeper BASE_L_OFFSET so carcasses don't collide in the L. North run = 2085.
 */
export const SINGLE_COLUMN: KitchenLayout = {
  runs: [
    {
      id: "west",
      wall: "west",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // South → L: … DW · drawers 335
      // 15+600+600+290+900+610+335 = 3350 (= 3930 − BASE_L_OFFSET)
      base: [
        { catalog: "filler-15" },
        {
          catalog: "tall-fridge-600",
          hinge: "left",
        },
        {
          catalog: "base-microwave-600",
          fitted: { microwave: "appliance-microwave-600" },
        },
        { catalog: "base-drawers-290" },
        {
          catalog: "base-sink-900",
          fitted: { sink: "sink-single-wide", tap: "tap-arch" },
        },
        { catalog: "base-dishwasher-610" },
        { catalog: "base-drawers-335" },
      ],
      // Wall ends at WALL_L_OFFSET: 3530.
      upper: [
        { catalog: "wall-door-900", gapBefore: 615 },
        { catalog: "wall-door-600" },
        { catalog: "wall-door-900" },
        { catalog: "wall-door-515", hinge: "right" },
      ],
      top: [
        { catalog: "top-deep-600", gapBefore: 15 },
        { catalog: "top-door-900" },
        { catalog: "top-door-600" },
        { catalog: "top-door-900" },
        { catalog: "top-door-515", hinge: "right" },
      ],
    },
    {
      id: "north",
      wall: "north-kitchen",
      offset: 0,
      countertop: "cl-chromix-stribrny",
      backsplash: { height: BACKSPLASH_HEIGHT },
      // Base: 580+470+600+435 = 2085. Wall/top: 400+650+600+435 = 2085.
      base: [
        {
          catalog: "base-drawers-470",
          gapBefore: BASE_L_OFFSET,
        },
        {
          catalog: "base-oven-hob-600",
          fitted: { hob: "appliance-hob-600", oven: "appliance-oven-600" },
        },
        { catalog: "base-drawers-435" },
      ],
      upper: [
        {
          catalog: "wall-door-650",
          gapBefore: WALL_L_OFFSET,
          hinge: "left",
        },
        {
          catalog: "wall-door-600",
          hinge: "right",
          fitted: { hood: "appliance-hood-600" },
        },
        { catalog: "wall-door-435", hinge: "right" },
      ],
      top: [
        {
          catalog: "top-door-650",
          gapBefore: WALL_L_OFFSET,
          hinge: "left",
        },
        { catalog: "top-door-600", hinge: "right" },
        { catalog: "top-door-435", hinge: "right" },
      ],
    },
  ],
};
