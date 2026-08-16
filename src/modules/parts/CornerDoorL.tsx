import type { Material } from "three";
import { CORNER_DOOR_POST, PANEL, mm } from "../../units";

type BaseProps = {
  variant: "base-corner";
  width: number;
  depth: number;
  height: number;
  returnSide: "start" | "end";
  material: Material;
  arm?: number;
  thickness?: number;
};

type WallProps = {
  variant: "wall-l";
  height: number;
  material: Material;
  /** World mm — west door outer plane (constant X). */
  westDoorX: number;
  /** World mm — north door outer plane (constant Z). */
  northDoorZ: number;
  /** World mm — centre of the west-run end gap (along Z). */
  westGapCenterZ: number;
  /** World mm — centre of the north-run start gap (along X). */
  northGapCenterX: number;
  yCenter: number;
  arm?: number;
  thickness?: number;
};

/**
 * L-shaped corner filler: two door-thick arms whose outer faces are flush with
 * the neighbouring fronts. Pair with insets of `arm` on each abutting bank.
 */
export const CornerDoorL = (props: BaseProps | WallProps) => {
  const armMm = props.arm ?? CORNER_DOOR_POST;
  const tMm = props.thickness ?? PANEL;
  const arm = mm(armMm);
  const t = mm(tMm);
  const h = mm(props.height);
  const mat = props.material;

  if (props.variant === "base-corner") {
    const w = mm(props.width);
    const d = mm(props.depth);
    const side = props.returnSide === "start" ? -1 : 1;
    const p = mm(PANEL);
    const into = -side;
    // Inner L in the room — east of the corner square when the return is west
    const innerX = side * (w / 2 - d);
    const doorMainZ = d / 2 + p;
    const doorReturnX = innerX + into * p;

    // Narrow arms flush with each drawer bank, meeting at the inner seam
    const mainArmX = innerX + into * (arm / 2);
    const mainArmZ = doorMainZ - t / 2;
    const retArmX = doorReturnX - into * (t / 2);
    const retArmZ = d / 2 + arm / 2;

    // 45° face into the room — the strip you see standing in the L
    const face = arm * 0.72;
    const postX = innerX + into * (p + face * 0.15);
    const postZ = d / 2 + p + face * 0.15;
    // Front-plane part: sits on the toekick like the neighbouring drawer
    // fronts, so the plinth keeps its recessed L underneath.
    const midY = h / 2;

    return (
      <group>
        <mesh position={[mainArmX, midY, mainArmZ]} material={mat}>
          <boxGeometry args={[arm, h, t]} />
        </mesh>
        <mesh position={[retArmX, midY, retArmZ]} material={mat}>
          <boxGeometry args={[t, h, arm]} />
        </mesh>
        <mesh
          position={[postX, midY, postZ]}
          rotation={[0, (into > 0 ? -1 : 1) * (Math.PI / 4), 0]}
          material={mat}
        >
          <boxGeometry args={[face, h, face]} />
        </mesh>
      </group>
    );
  }

  // Wall L — world mm centres, door-thick arms flush with fronts
  return (
    <group>
      <mesh
        position={[
          mm(props.westDoorX - tMm / 2),
          props.yCenter,
          mm(props.westGapCenterZ),
        ]}
        material={mat}
      >
        <boxGeometry args={[t, h, arm]} />
      </mesh>
      <mesh
        position={[
          mm(props.northGapCenterX),
          props.yCenter,
          mm(props.northDoorZ - tMm / 2),
        ]}
        material={mat}
      >
        <boxGeometry args={[arm, h, t]} />
      </mesh>
    </group>
  );
};
