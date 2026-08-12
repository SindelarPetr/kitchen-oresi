import type { KitchenLayout, LayoutId } from "../../layout/types";
import { DOUBLE_COLUMN } from "./doubleColumn";
import { SINGLE_COLUMN } from "./singleColumn";
import { REVERSE_SPLIT_COLUMNS } from "./reverseSplitColumns";
import { SPLIT_COLUMNS } from "./splitColumns";

export type { LayoutId };

export type LayoutVariant = {
  id: LayoutId;
  label: string;
  /** One line shown under the name in the picker. */
  summary: string;
  layout: KitchenLayout;
};

/**
 * Alternative arrangements of the same room. Add a file per variant and
 * register it here; the picker and the resolver pick it up automatically.
 */
export const LAYOUTS: Record<LayoutId, LayoutVariant> = {
  "double-column": {
    id: "double-column",
    label: "Double-column kitchen",
    summary:
      "Fridge column flush to the south window wall, oven column beside it, sink on the long run, hob on the short run.",
    layout: DOUBLE_COLUMN,
  },
  "single-column": {
    id: "single-column",
    label: "Single column",
    summary:
      "Fridge column only; oven under the hob, microwave under the worktop, and an 800 mm double-bowl sink on the long run.",
    layout: SINGLE_COLUMN,
  },
  "split-columns": {
    id: "split-columns",
    label: "Split columns",
    summary:
      "Oven column at the south window wall; fridge next to the door; hob then dishwasher then sink on the long run.",
    layout: SPLIT_COLUMNS,
  },
  "reverse-split-columns": {
    id: "reverse-split-columns",
    label: "Reverse split columns",
    summary:
      "Fridge column at the south window wall; hob on the north run with clearance before the oven column at the door.",
    layout: REVERSE_SPLIT_COLUMNS,
  },
};

export const DEFAULT_LAYOUT_ID: LayoutId = "double-column";

export const LAYOUT_LIST: LayoutVariant[] = Object.values(LAYOUTS);

export const asLayoutId = (id: unknown): LayoutId =>
  typeof id === "string" && id in LAYOUTS ? (id as LayoutId) : DEFAULT_LAYOUT_ID;

export const getLayout = (id: unknown): KitchenLayout =>
  LAYOUTS[asLayoutId(id)].layout;
