import { mm, PANEL } from "../../units";
import type { Material } from "three";

type Props = {
  width: number;
  depth: number;
  height: number;
  /** Number of evenly spaced shelves (ignored if `atMm` is set). */
  shelves?: number;
  /** Explicit shelf heights from the carcass floor, in mm. */
  atMm?: number[];
  /** Cabinet interior melamine. */
  material: Material;
  moduleId?: string;
  onInspectShelf?: (index: number) => void;
};

/** Interior shelf planks. */
export const Shelf = ({
  width,
  depth,
  height,
  shelves = 0,
  atMm,
  material,
  onInspectShelf,
}: Props) => {
  const w = mm(width - PANEL * 2 - 8);
  const d = mm(depth - PANEL - 36);
  const h = mm(height);
  const plank = mm(18);
  const z = -mm(depth) / 2 + mm(PANEL) + d / 2 + mm(4);

  const ys =
    atMm && atMm.length > 0
      ? atMm.map((y) => mm(y))
      : Array.from({ length: shelves }, (_, i) => {
          const t = (i + 1) / (shelves + 1);
          return t * h;
        });

  return (
    <group>
      {ys.map((y, i) => (
        <mesh
          key={i}
          position={[0, y, z]}
          material={material}
          onClick={(e) => {
            if (!onInspectShelf) return;
            e.stopPropagation();
            onInspectShelf(i);
          }}
        >
          <boxGeometry args={[w, plank, d]} />
        </mesh>
      ))}
    </group>
  );
};
