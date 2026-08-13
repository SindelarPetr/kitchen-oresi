import type { Material } from "three";
import { mm } from "../../units";

type Props = {
  width: number;
  depth: number;
  height: number;
  material: Material;
  exteriorMaterial?: Material;
  /**
   * Which end of the run-local width the return leg sits on.
   * North-kitchen jog corner → `"end"`.
   */
  returnSide?: "start" | "end";
  /** Total return length from the wall (mm). */
  returnLength?: number;
  /** Number of horizontal L-planks (default 3). */
  shelfCount?: number;
};

const PLANK_THICKNESS_MM = 28;

/**
 * Minimal open corner shelving: only horizontal L-planks.
 * Front and return side stay completely open — no carcass, backs, or uprights.
 */
export const OpenCornerCarcass = ({
  width,
  depth,
  height,
  material,
  exteriorMaterial,
  returnSide = "end",
  returnLength,
  shelfCount = 3,
}: Props) => {
  const mat = exteriorMaterial ?? material;
  const w = mm(width);
  const d = mm(depth);
  const h = mm(height);
  const plank = mm(PLANK_THICKNESS_MM);
  const leg = mm(Math.max(returnLength ?? width, depth + 200));
  const side = returnSide === "start" ? -1 : 1;

  // L: main run arm (along wall) + return arm (into the room).
  // Corner square is shared — main arm stops short of the return strip.
  const returnArmDepth = leg; // from wall face through the tip
  const mainArmLength = w - d; // clear run length before the corner square
  const mainCenterX = -side * (d / 2 + mainArmLength / 2);
  const cornerCenterX = side * (w / 2 - d / 2);
  // Module origin is carcass centre; wall face is at -d/2
  const mainZ = 0;
  const returnCenterZ = -d / 2 + returnArmDepth / 2;

  const count = Math.max(1, shelfCount);
  // Evenly space planks inside the height (inset half a plank from top/bottom)
  const inset = plank / 2 + mm(4);
  const span = Math.max(h - inset * 2, plank);
  const ys = Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    return inset + t * span;
  });

  return (
    <group>
      {ys.map((y, i) => (
        <group key={i}>
          {/* Arm along the run — open front */}
          <mesh position={[mainCenterX, y, mainZ]} material={mat}>
            <boxGeometry args={[mainArmLength, plank, d]} />
          </mesh>
          {/* Corner square + return into the room — open on the room side */}
          <mesh position={[cornerCenterX, y, returnCenterZ]} material={mat}>
            <boxGeometry args={[d, plank, returnArmDepth]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
