import type { ComponentType } from "react";
import type { MenuTabId } from "../../layout/types";
import { LayoutPanel } from "../sections/LayoutPanel";
import { MaterialsPanel } from "../sections/MaterialsPanel";
import { FixturesPanel } from "../sections/FixturesPanel";
import { ViewPanel } from "../sections/ViewPanel";
import { GuidesPanel } from "../sections/GuidesPanel";
import type { IconName } from "./Icon";

export type MenuDestination = {
  id: MenuTabId;
  label: string;
  icon: IconName;
  Component: ComponentType;
};

export const MENU_DESTINATIONS: MenuDestination[] = [
  { id: "layout", label: "Layout", icon: "layout", Component: LayoutPanel },
  { id: "materials", label: "Materials", icon: "materials", Component: MaterialsPanel },
  { id: "fixtures", label: "Fixtures", icon: "fixtures", Component: FixturesPanel },
  { id: "view", label: "View", icon: "view", Component: ViewPanel },
  { id: "guides", label: "Guides", icon: "guides", Component: GuidesPanel },
];

export const destinationById = (id: MenuTabId) =>
  MENU_DESTINATIONS.find((d) => d.id === id) ?? MENU_DESTINATIONS[0];
