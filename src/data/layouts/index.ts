import type { KitchenLayout, LayoutId } from "../../layout/types";
import { SINGLE_COLUMN } from "./singleColumn";

export type { LayoutId };

export type LayoutVariant = {
  id: LayoutId;
  label: string;
  /** One line shown under the name in the picker. */
  summary: string;
  layout: KitchenLayout;
};

/**
 * Active layouts only. Older variants live in `archive/` and are not registered
 * here — restore them only when explicitly asked.
 */
export const LAYOUTS: Record<LayoutId, LayoutVariant> = {
  "single-column": {
    id: "single-column",
    label: "Single column",
    summary:
      "Fridge column only; oven under the hob, microwave under the worktop, and a single-bowl sink on the long run.",
    layout: SINGLE_COLUMN,
  },
};

export const DEFAULT_LAYOUT_ID: LayoutId = "single-column";

export const LAYOUT_LIST: LayoutVariant[] = Object.values(LAYOUTS);

export const asLayoutId = (id: unknown): LayoutId =>
  typeof id === "string" && id in LAYOUTS ? (id as LayoutId) : DEFAULT_LAYOUT_ID;

export const getLayout = (id: unknown): KitchenLayout =>
  LAYOUTS[asLayoutId(id)].layout;
