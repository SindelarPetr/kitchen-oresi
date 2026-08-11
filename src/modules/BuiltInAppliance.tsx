import { Outlines } from "@react-three/drei";
import type { Material } from "three";
import { useKitchen } from "../state/useKitchen";
import { FRONT_GAP, mm, PANEL } from "../units";
import { useOpenRotation } from "./useOpenAnimation";
import {
  useBuiltInFaceTexture,
  type BuiltInFaceKind,
} from "./builtInFaceTexture";

type DoorHinge = "drop" | "left" | "right";

type Props = {
  moduleId: string;
  kind: BuiltInFaceKind;
  /** Column / housing width & depth (mm). */
  width: number;
  depth: number;
  height: number;
  /** Local Y of the aperture bottom (mm). */
  y0: number;
  /** Oven: drop. Microwave: side hinge. */
  hinge?: DoorHinge;
  selected?: boolean;
};

/**
 * Built-in oven / microwave face — full column width, flush with cabinet doors.
 * Drop: hinges at the bottom into the room. Side: left/right like a cabinet door.
 */
export const BuiltInAppliance = ({
  moduleId,
  kind,
  width,
  depth,
  height,
  y0,
  hinge = kind === "microwave" ? "left" : "drop",
  selected,
}: Props) => {
  const map = useBuiltInFaceTexture(kind);
  const select = useKitchen((s) => s.select);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const isDrop = hinge === "drop";
  const sideSign = hinge === "left" ? -1 : 1;
  const doorRef = useOpenRotation(
    moduleId,
    isDrop ? "x" : "y",
    ((isDrop ? 75 : 95) * Math.PI) / 180,
    isDrop ? 1 : sideSign,
    false,
  );

  const w = mm(width - FRONT_GAP);
  const h = mm(height - FRONT_GAP);
  const d = mm(depth);
  const faceZ = d / 2;
  const bodyD = d - mm(PANEL) - mm(8);
  const doorBottom = mm(FRONT_GAP) / 2;
  const pivotX = hinge === "left" ? -w / 2 : w / 2;

  const face = (
    <mesh position={[0, 0, mm(PANEL) / 2]}>
      <boxGeometry args={[w, h, mm(PANEL)]} />
      <meshStandardMaterial
        map={map ?? undefined}
        color={map ? "#ffffff" : "#0a0a0c"}
        roughness={0.22}
        metalness={0.65}
        envMapIntensity={0.85}
      />
      {selected && <Outlines thickness={2} color="#4ea1ff" />}
    </mesh>
  );

  return (
    <group
      position={[0, mm(y0), 0]}
      onClick={(e) => {
        e.stopPropagation();
        select(moduleId);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(moduleId);
      }}
    >
      {/* Recessed body */}
      <mesh position={[0, mm(height) / 2, faceZ - mm(PANEL) - bodyD / 2]}>
        <boxGeometry args={[w * 0.98, h * 0.98, bodyD]} />
        <meshStandardMaterial color="#1a1c20" roughness={0.7} metalness={0.35} />
      </mesh>
      {isDrop ? (
        <group position={[0, doorBottom, faceZ]}>
          <group ref={doorRef}>
            <group position={[0, h / 2, 0]}>{face}</group>
          </group>
        </group>
      ) : (
        <group position={[0, doorBottom + h / 2, faceZ]}>
          <group position={[pivotX, 0, 0]}>
            <group ref={doorRef}>
              <group position={[-pivotX, 0, 0]}>{face}</group>
            </group>
          </group>
        </group>
      )}
    </group>
  );
};

/** Horizontal filler rail in cabinet finish between stacked appliances. */
export const ColumnRail = ({
  width,
  depth,
  height,
  y0,
  material,
}: {
  width: number;
  depth: number;
  height: number;
  y0: number;
  material: Material;
}) => (
  <mesh
    position={[
      0,
      mm(y0) + mm(height) / 2,
      mm(depth) / 2 + mm(PANEL) / 2,
    ]}
    material={material}
  >
    <boxGeometry args={[mm(width - FRONT_GAP), mm(height), mm(PANEL)]} />
  </mesh>
);
