import type { ComponentType } from "react";
import type { MenuTabId } from "../../state/useKitchen";
import { InstallationsPanel } from "../panels/InstallationsPanel";
import { KitchenPanel } from "../panels/KitchenPanel";
import { PersonPanel } from "../panels/PersonPanel";
import { ViewPanel } from "../panels/ViewPanel";
import type { IconName } from "./Icon";

export type MenuTab = {
  id: MenuTabId;
  label: string;
  icon: IconName;
  Panel: ComponentType;
};

export const TABS: MenuTab[] = [
  { id: "view", label: "View", icon: "view", Panel: ViewPanel },
  { id: "kitchen", label: "Kitchen", icon: "kitchen", Panel: KitchenPanel },
  { id: "person", label: "Person", icon: "person", Panel: PersonPanel },
  { id: "outlets", label: "Outlets", icon: "outlets", Panel: InstallationsPanel },
];
