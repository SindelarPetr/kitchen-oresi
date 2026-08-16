import type { LightingPlan } from "../layout/types";

export const LIGHTING: LightingPlan = {
  circuits: [
    {
      id: "under-cabinet-led",
      label: "Under-cabinet LED",
      fitting: "led-strip",
      on: true,
      tempK: 4000,
      underCabinet: true,
    },
  ],
};
