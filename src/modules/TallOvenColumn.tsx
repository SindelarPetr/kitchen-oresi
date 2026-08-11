import { Outlines } from "@react-three/drei";
import { Suspense } from "react";
import type { Material } from "three";
import { APPLIANCES } from "../catalog";
import { useFinishMaterial } from "../materials/useFinishMaterial";
import { useInteriorMaterial } from "../materials/useInteriorMaterial";
import { useKitchen } from "../state/useKitchen";
import { FRONT_GAP, PANEL, mm } from "../units";
import type { ResolvedModule } from "../layout/types";
import { BuiltInAppliance, ColumnRail } from "./BuiltInAppliance";
import { Carcass } from "./parts/Carcass";
import { RevealBacking } from "./parts/RevealBacking";
import { useOpenRotation, useOpenTranslate } from "./useOpenAnimation";

type Props = { module: ResolvedModule };

/** Bottom drawer under oven, then oven, rail, microwave, rail, top door. */
const BOTTOM_H = 720;
const RAIL = PANEL;

const ColumnDoor = ({
  moduleId,
  width,
  height,
  y0,
  depth,
  hinge,
  material,
  selected,
}: {
  moduleId: string;
  width: number;
  height: number;
  y0: number;
  depth: number;
  hinge: "left" | "right";
  material: Material;
  selected: boolean;
}) => {
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const w = mm(width);
  const h = mm(height);
  const sign = hinge === "left" ? -1 : 1;
  const pivotX = hinge === "left" ? -w / 2 : w / 2;
  const ref = useOpenRotation(moduleId, "y", (95 * Math.PI) / 180, sign);
  const fw = w - mm(FRONT_GAP);
  const fh = h - mm(FRONT_GAP);

  return (
    <group
      position={[0, mm(y0), mm(depth) / 2]}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(moduleId);
      }}
    >
      <group position={[pivotX, 0, 0]}>
        <group ref={ref}>
          <group position={[-pivotX, 0, 0]}>
            <mesh position={[0, h / 2, mm(PANEL) / 2]} material={material}>
              <boxGeometry args={[fw, fh, mm(PANEL)]} />
              {selected && <Outlines thickness={2} color="#4ea1ff" />}
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

const ColumnDrawer = ({
  moduleId,
  width,
  height,
  y0,
  depth,
  material,
  trayMaterial,
  selected,
}: {
  moduleId: string;
  width: number;
  height: number;
  y0: number;
  depth: number;
  material: Material;
  trayMaterial: Material;
  selected: boolean;
}) => {
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const w = mm(width - FRONT_GAP);
  const h = mm(height - FRONT_GAP);
  const pull = Math.min(mm(depth) * 0.65, mm(380));
  const ref = useOpenTranslate(moduleId, pull);
  const trayDepth = Math.max(mm(depth - 60), mm(180));
  const wall = mm(16);
  const bottom = mm(12);
  const trayW = w * 0.9;
  const trayH = Math.max(h * 0.72, mm(40));

  return (
    <group
      position={[0, mm(y0) + mm(height) / 2, mm(depth) / 2]}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(moduleId);
      }}
    >
      <group ref={ref}>
        <group position={[0, -h * 0.05, -trayDepth / 2 - mm(2)]}>
          <mesh
            position={[0, -trayH / 2 + bottom / 2, 0]}
            material={trayMaterial}
          >
            <boxGeometry args={[trayW, bottom, trayDepth]} />
          </mesh>
          <mesh position={[-(trayW - wall) / 2, 0, 0]} material={trayMaterial}>
            <boxGeometry args={[wall, trayH, trayDepth]} />
          </mesh>
          <mesh position={[(trayW - wall) / 2, 0, 0]} material={trayMaterial}>
            <boxGeometry args={[wall, trayH, trayDepth]} />
          </mesh>
          <mesh
            position={[0, 0, -(trayDepth - wall) / 2]}
            material={trayMaterial}
          >
            <boxGeometry args={[trayW - wall * 2, trayH, wall]} />
          </mesh>
        </group>
        <mesh position={[0, 0, mm(PANEL) / 2]} material={material}>
          <boxGeometry args={[w, h, mm(PANEL)]} />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
      </group>
    </group>
  );
};

const TallOvenColumnBody = ({ module }: Props) => {
  const finishId = useKitchen((s) => s.resolveFinish(module.id, "tall"));
  const cabinetInteriorId = useKitchen((s) => s.cabinetInterior);
  const drawerInteriorId = useKitchen((s) => s.drawerInterior);
  const material = useFinishMaterial(finishId);
  const interiorMaterial = useInteriorMaterial(cabinetInteriorId);
  const drawerMaterial = useInteriorMaterial(drawerInteriorId);
  const selectedId = useKitchen((s) => s.selectedId);
  const select = useKitchen((s) => s.select);
  const hinge = (module.openable?.hingeSide ?? "left") as "left" | "right";
  const selected = selectedId === module.id;

  const oven = APPLIANCES[module.fitted?.oven ?? "appliance-oven-600"];
  const mw = APPLIANCES[module.fitted?.microwave ?? "appliance-microwave-600"];
  const ovenH = oven?.size.height ?? 595;
  const mwH = mw?.size.height ?? 380;

  const ovenY0 = BOTTOM_H + RAIL;
  const rail2Y0 = ovenY0 + ovenH;
  const mwY0 = rail2Y0 + RAIL;
  const rail3Y0 = mwY0 + mwH;
  const topY0 = rail3Y0 + RAIL;
  const topH = Math.max(module.size.height - topY0, 200);

  const bottomId = `${module.id}-bottom`;
  const topId = `${module.id}-top`;

  return (
    <group
      position={[
        mm(module.position[0]),
        mm(module.position[1]),
        mm(module.position[2]),
      ]}
      rotation={[0, module.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        select(module.id);
      }}
    >
      <Carcass
        width={module.size.width}
        depth={module.size.depth}
        height={module.size.height}
        material={interiorMaterial}
        exteriorMaterial={material}
      />
      <RevealBacking
        width={module.size.width}
        height={module.size.height}
        depth={module.size.depth}
        material={drawerMaterial}
      />
      <ColumnDrawer
        moduleId={bottomId}
        width={module.size.width}
        height={BOTTOM_H}
        y0={0}
        depth={module.size.depth}
        material={material}
        trayMaterial={drawerMaterial}
        selected={selectedId === bottomId || selected}
      />
      <ColumnRail
        width={module.size.width}
        depth={module.size.depth}
        height={RAIL}
        y0={BOTTOM_H}
        material={material}
      />
      <BuiltInAppliance
        moduleId={`${module.id}-oven`}
        kind="oven"
        hinge="drop"
        width={module.size.width}
        depth={module.size.depth}
        height={ovenH}
        y0={ovenY0}
        selected={selectedId === `${module.id}-oven`}
      />
      <ColumnRail
        width={module.size.width}
        depth={module.size.depth}
        height={RAIL}
        y0={rail2Y0}
        material={material}
      />
      <BuiltInAppliance
        moduleId={`${module.id}-mw`}
        kind="microwave"
        hinge={
          (mw?.openable?.hinge === "right" ? "right" : "left") as
            | "left"
            | "right"
        }
        width={module.size.width}
        depth={module.size.depth}
        height={mwH}
        y0={mwY0}
        selected={selectedId === `${module.id}-mw`}
      />
      <ColumnRail
        width={module.size.width}
        depth={module.size.depth}
        height={RAIL}
        y0={rail3Y0}
        material={material}
      />
      <ColumnDoor
        moduleId={topId}
        width={module.size.width}
        height={topH}
        y0={topY0}
        depth={module.size.depth}
        hinge={hinge}
        material={material}
        selected={selectedId === topId || selected}
      />
    </group>
  );
};

export const TallOvenColumn = ({ module }: Props) => (
  <Suspense fallback={null}>
    <TallOvenColumnBody module={module} />
  </Suspense>
);
