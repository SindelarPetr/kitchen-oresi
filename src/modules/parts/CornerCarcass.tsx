import { mm, PANEL, CORNER_DOOR_POST } from "../../units";
import type { Material } from "three";
import { Carcass } from "./Carcass";
import { CornerDoorL } from "./CornerDoorL";

type Props = {
  width: number;
  depth: number;
  height: number;
  material: Material;
  /** Outside / end panels — cabinet finish. */
  exteriorMaterial?: Material;
  /**
   * Which end of the run-local width the return leg sits on.
   * North-kitchen corner at the west wall → "start" (local −X).
   */
  returnSide?: "start" | "end";
  /** Total leg length from the wall; defaults to the unit width. */
  returnLength?: number;
  /** Door-clearance L arm length (mm). 0 disables. */
  doorPost?: number;
};

/**
 * L-shaped corner carcass: main run along the wall plus a return leg.
 * The return opens toward the room so a drawer bank can sit on that face.
 */
export const CornerCarcass = ({
  width,
  depth,
  height,
  material,
  exteriorMaterial,
  returnSide = "start",
  returnLength,
  doorPost = CORNER_DOOR_POST,
}: Props) => {
  const w = mm(width);
  const d = mm(depth);
  const h = mm(height);
  const p = mm(PANEL);
  const leg = mm(returnLength ?? width);
  const returnExtra = Math.max(leg - d, mm(200));
  const side = returnSide === "start" ? -1 : 1;
  const stripCenterX = side * (w / 2 - d / 2);
  const wallX = stripCenterX + side * (d / 2 - p / 2);
  const innerX = stripCenterX - side * (d / 2 - p / 2);
  const tipZ = d / 2 + returnExtra - p / 2;
  const midZ = d / 2 + returnExtra / 2;
  const exterior = exteriorMaterial ?? material;

  return (
    <group>
      <Carcass
        width={width}
        depth={depth}
        height={height}
        material={material}
        exteriorMaterial={exterior}
        openTop
      />
      {/* Return bottom / top — interior */}
      <mesh position={[stripCenterX, p / 2, midZ]} material={material}>
        <boxGeometry args={[d - p, p, returnExtra]} />
      </mesh>
      <mesh position={[stripCenterX, h - p / 2, midZ]} material={material}>
        <boxGeometry args={[d - p, p, returnExtra]} />
      </mesh>
      {/* Back against the side wall — interior */}
      <mesh position={[wallX, h / 2, midZ]} material={material}>
        <boxGeometry args={[p, h, returnExtra]} />
      </mesh>
      {/* Inner upright at the L seam */}
      <mesh position={[innerX, h / 2, d / 2 + p / 2]} material={material}>
        <boxGeometry args={[p, h, p * 2]} />
      </mesh>
      {/* Tip end panel — exterior finish (visible from outside the run) */}
      <mesh position={[stripCenterX, h / 2, tipZ]} material={exterior}>
        <boxGeometry args={[d - p * 2, h, p]} />
      </mesh>
      {/* Flush L filler — drawers are inset by doorPost on each face */}
      {doorPost > 0 && (
        <CornerDoorL
          variant="base-corner"
          width={width}
          depth={depth}
          height={height}
          returnSide={returnSide}
          material={exterior}
          arm={doorPost}
        />
      )}
    </group>
  );
};

/**
 * Placement for the return-leg drawer bank (mm, module-local).
 * Origin of the returned group is the front plane centre.
 *
 * Only the protruding leg past the main carcass gets drawers — otherwise the
 * return bank overlaps the main-face drawers in the corner square.
 * `doorPost` insets the bank from the L seam for the corner filler arms.
 */
export const cornerReturnFront = (
  width: number,
  depth: number,
  returnLength: number,
  returnSide: "start" | "end" = "start",
  doorPost = CORNER_DOOR_POST,
) => {
  const side = returnSide === "start" ? -1 : 1;
  const stripCenterX = side * (width / 2 - depth / 2);
  const faceX = stripCenterX - side * (depth / 2);
  // Protruding length beyond the main box (minus tip end panel)
  const returnExtra = Math.max(returnLength - depth, 200);
  const faceWidth = Math.max(returnExtra - PANEL - doorPost, 150);
  const faceCenterZ = depth / 2 + doorPost + faceWidth / 2;
  const rotationY = returnSide === "start" ? Math.PI / 2 : -Math.PI / 2;
  return {
    position: [faceX, 0, faceCenterZ] as [number, number, number],
    rotationY,
    width: faceWidth,
    depth,
  };
};
