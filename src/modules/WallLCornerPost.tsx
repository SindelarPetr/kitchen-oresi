import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { INTERIORS } from "../catalog";
import { useResolvedScene } from "../layout/useResolvedScene";
import { useKitchen } from "../state/useKitchen";
import { wallFrame } from "../layout/wallFrame";
import type { ResolvedModule } from "../layout/types";
import { J_PULL_H } from "./parts/Handle";
import {
  BASE_CARCASS_HEIGHT,
  PANEL,
  PLINTH_HEIGHT,
  TOP_CABINET_HEIGHT,
  WALL_CABINET_BOTTOM,
  WALL_CABINET_HEIGHT,
  WALL_L_OFFSET,
  BASE_L_OFFSET,
  mm,
} from "../units";

/** White melamine — not cabinet door finish. */
const useWhitePadMaterial = () => {
  const def = INTERIORS["interior-white"];
  return useMemo(
    () =>
      new MeshStandardMaterial({
        color: def.color,
        roughness: def.roughness,
        metalness: 0,
      }),
    [def.color, def.roughness],
  );
};

const lastOnRun = (
  modules: ResolvedModule[],
  runId: string,
  row: "base" | "upper" | "top",
) => {
  const rowMods = modules.filter(
    (m) =>
      m.runId === runId &&
      m.row === row &&
      (m.kind === "wall" || m.kind === "base"),
  );
  return rowMods[rowMods.length - 1];
};

const firstOnRun = (
  modules: ResolvedModule[],
  runId: string,
  row: "base" | "upper" | "top",
) =>
  modules.find(
    (m) =>
      m.runId === runId &&
      m.row === row &&
      (m.kind === "wall" || m.kind === "base"),
  );

type LSlabProps = {
  west: ResolvedModule;
  north: ResolvedModule;
  /** Bottom of the slab (mm). */
  y0: number;
  /** Full carcass height before J-pull trim (mm). */
  height: number;
  /** Inset from the bottom (wall J-pulls) or top (base drawer J-pulls). */
  trim: "bottom" | "top";
  /** Minimum arm length (wall vs base L clear). */
  minArm: number;
  material: MeshStandardMaterial;
};

/** White L flush with both door planes, filling the L notch. */
const LCornerSlab = ({
  west,
  north,
  y0,
  height,
  trim,
  minArm,
  material,
}: LSlabProps) => {
  const westDoorX =
    west.position[0] + Math.sin(west.rotationY) * (west.size.depth / 2 + PANEL);
  const northDoorZ =
    north.position[2] +
    Math.cos(north.rotationY) * (north.size.depth / 2 + PANEL);

  const westAlongZ = -Math.sin(west.rotationY);
  const westEndZ = west.position[2] + westAlongZ * (west.size.width / 2);
  const northAlongX = Math.cos(north.rotationY);
  const northStartX =
    north.position[0] - northAlongX * (north.size.width / 2);

  const northWallZ = wallFrame("north-kitchen").origin[1];
  const westWallX = wallFrame("west").origin[0];

  const westArmLen = Math.max(westEndZ - northWallZ, minArm);
  const northArmLen = Math.max(northStartX - westWallX, minArm);
  const westArmZ = northWallZ + westArmLen / 2;
  const northArmX = westWallX + northArmLen / 2;

  const t = mm(PANEL);
  const inset = J_PULL_H;
  const h = mm(height) - inset;
  const y =
    trim === "bottom"
      ? mm(y0) + inset + h / 2
      : mm(y0) + h / 2;

  return (
    <group>
      <mesh
        position={[mm(westDoorX - PANEL / 2), y, mm(westArmZ)]}
        material={material}
      >
        <boxGeometry args={[t, h, mm(westArmLen)]} />
      </mesh>
      <mesh
        position={[mm(northArmX), y, mm(northDoorZ - PANEL / 2)]}
        material={material}
      >
        <boxGeometry args={[mm(northArmLen), h, t]} />
      </mesh>
    </group>
  );
};

/**
 * White L-slabs in the west × north-kitchen notch — base drawers and wall stack.
 */
export const WallLCornerPost = () => {
  const showWallUnits = useKitchen((s) => s.show.wallUnits);
  const scene = useResolvedScene();
  const whitePad = useWhitePadMaterial();

  const westBase = lastOnRun(scene.modules, "west", "base");
  const northBase = firstOnRun(scene.modules, "north", "base");

  const westMid = lastOnRun(scene.modules, "west", "upper");
  const westTop = lastOnRun(scene.modules, "west", "top");
  const northMid = firstOnRun(scene.modules, "north", "upper");
  const northTop = firstOnRun(scene.modules, "north", "top");

  const westWall = westMid ?? westTop;
  const northWall = northMid ?? northTop;
  const hasMid = Boolean(westMid && northMid);
  const hasTop = Boolean(westTop && northTop);
  const wallHeight =
    hasMid && hasTop
      ? WALL_CABINET_HEIGHT + TOP_CABINET_HEIGHT
      : hasTop
        ? TOP_CABINET_HEIGHT
        : WALL_CABINET_HEIGHT;
  const wallY0 =
    hasMid || !hasTop
      ? WALL_CABINET_BOTTOM
      : WALL_CABINET_BOTTOM + WALL_CABINET_HEIGHT;

  return (
    <group>
      {westBase && northBase && (
        <LCornerSlab
          west={westBase}
          north={northBase}
          y0={PLINTH_HEIGHT}
          height={BASE_CARCASS_HEIGHT}
          trim="top"
          minArm={BASE_L_OFFSET}
          material={whitePad}
        />
      )}
      {showWallUnits && westWall && northWall && (
        <LCornerSlab
          west={westWall}
          north={northWall}
          y0={wallY0}
          height={wallHeight}
          trim="bottom"
          minArm={WALL_L_OFFSET}
          material={whitePad}
        />
      )}
    </group>
  );
};
