import { Suspense } from "react";
import { APPLIANCES } from "../catalog";
import { useFinishMaterial } from "../materials/useFinishMaterial";
import { useInteriorMaterial } from "../materials/useInteriorMaterial";
import { useKitchen } from "../state/useKitchen";
import { PANEL, mm } from "../units";
import type { ResolvedModule } from "../layout/types";
import { BuiltInAppliance, ColumnRail } from "./BuiltInAppliance";
import type { BuiltInFaceKind } from "./builtInFaceTexture";
import { ColumnDrawer } from "./parts/ColumnFronts";
import { RevealBacking } from "./parts/RevealBacking";

type Props = {
  module: ResolvedModule;
  applianceId: string;
  kind: BuiltInFaceKind;
};

const RAIL = PANEL;

/**
 * Under-worktop housing: appliance flush at the top of the carcass, drawer in
 * the leftover height below. The carcass itself comes from `Cabinet`.
 */
const BaseApplianceHousingBody = ({ module, applianceId, kind }: Props) => {
  const finishId = useKitchen((s) =>
    s.resolveFinish(
      module.id,
      module.kind === "wall"
        ? module.size.depth > 400
          ? "top"
          : "wall"
        : "base",
    ),
  );
  const drawerInteriorId = useKitchen((s) => s.drawerInterior);
  const material = useFinishMaterial(finishId);
  const drawerMaterial = useInteriorMaterial(drawerInteriorId);
  const selectedId = useKitchen((s) => s.selectedId);

  const def = APPLIANCES[applianceId];
  if (!def) return null;

  const applianceH = Math.min(def.size.height, module.size.height - RAIL);
  const applianceY0 = module.size.height - applianceH;
  const drawerH = Math.max(applianceY0 - RAIL, 0);

  const applianceModuleId = `${module.id}-${kind}`;
  const drawerId = `${module.id}-drawer`;
  const hinge =
    def.openable?.hinge === "drop"
      ? "drop"
      : def.openable?.hinge === "right"
        ? "right"
        : "left";

  return (
    <group
      position={[
        mm(module.position[0]),
        mm(module.position[1]),
        mm(module.position[2]),
      ]}
      rotation={[0, module.rotationY, 0]}
    >
      <RevealBacking
        width={module.size.width}
        height={module.size.height}
        depth={module.size.depth}
        material={drawerMaterial}
      />
      {drawerH > 0 && (
        <ColumnDrawer
          moduleId={drawerId}
          width={module.size.width}
          height={drawerH}
          y0={0}
          depth={module.size.depth}
          material={material}
          trayMaterial={drawerMaterial}
          selected={selectedId === drawerId}
        />
      )}
      {drawerH > 0 && (
        <ColumnRail
          width={module.size.width}
          depth={module.size.depth}
          height={RAIL}
          y0={drawerH}
          material={material}
        />
      )}
      <BuiltInAppliance
        moduleId={applianceModuleId}
        kind={kind}
        hinge={hinge}
        width={module.size.width}
        depth={module.size.depth}
        height={applianceH}
        y0={applianceY0}
        selected={selectedId === applianceModuleId}
      />
    </group>
  );
};

export const BaseApplianceHousing = (props: Props) => (
  <Suspense fallback={null}>
    <BaseApplianceHousingBody {...props} />
  </Suspense>
);
