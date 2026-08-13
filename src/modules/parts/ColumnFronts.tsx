import { Outlines } from "@react-three/drei";
import type { Material } from "three";
import { MappedBoxGeometry } from "../../materials/MappedBoxGeometry";
import { useKitchen } from "../../state/useKitchen";
import { FRONT_GAP, PANEL, mm } from "../../units";
import { useOpenRotation, useOpenTranslate } from "../useOpenAnimation";

/** Hinged panel over one aperture of a stacked column / housing. */
export const ColumnDoor = ({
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
              <MappedBoxGeometry args={[fw, fh, mm(PANEL)]} />
              {selected && <Outlines thickness={2} color="#4ea1ff" />}
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

/** Pull-out drawer over one aperture of a stacked column / housing. */
export const ColumnDrawer = ({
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
          <MappedBoxGeometry args={[w, h, mm(PANEL)]} />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
      </group>
    </group>
  );
};
