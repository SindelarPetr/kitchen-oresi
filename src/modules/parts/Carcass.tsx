import { mm, PANEL } from "../../units";
import type { Material } from "three";

type Props = {
  width: number;
  depth: number;
  height: number;
  /** Interior faces (back / top / bottom). */
  material: Material;
  /** Exposed outside ends — cabinet finish. Defaults to `material`. */
  exteriorMaterial?: Material;
  /** Omit top panel (sink / hob cutouts so the worktop opening is clear). */
  openTop?: boolean;
  /** Omit the entire bottom panel. */
  openBottom?: boolean;
  /**
   * Leave a rectangular hole in the bottom (mm), e.g. for an under-cabinet
   * hood. `centerX` is from the carcass centre along width (+ = run end).
   */
  bottomOpening?: { width: number; centerX: number };
};

export const Carcass = ({
  width,
  depth,
  height,
  material,
  exteriorMaterial,
  openTop = false,
  openBottom = false,
  bottomOpening,
}: Props) => {
  const w = mm(width);
  const d = mm(depth);
  const h = mm(height);
  const p = mm(PANEL);
  const exterior = exteriorMaterial ?? material;

  const bottomDepth = d - p;
  const bottomY = p / 2;
  const bottomZ = p / 2;
  const innerLeft = -(w - p * 2) / 2;
  const innerRight = (w - p * 2) / 2;

  const bottomPanels: Array<{ key: string; x: number; w: number }> = [];
  if (!openBottom) {
    if (!bottomOpening) {
      bottomPanels.push({ key: "full", x: 0, w: w - p * 2 });
    } else {
      const openW = mm(bottomOpening.width);
      const openCx = mm(bottomOpening.centerX);
      const openLeft = openCx - openW / 2;
      const openRight = openCx + openW / 2;
      if (openLeft > innerLeft + 0.0005) {
        const pw = openLeft - innerLeft;
        bottomPanels.push({ key: "left", x: innerLeft + pw / 2, w: pw });
      }
      if (innerRight > openRight + 0.0005) {
        const pw = innerRight - openRight;
        bottomPanels.push({ key: "right", x: openRight + pw / 2, w: pw });
      }
    }
  }

  return (
    <group>
      {/* Left / right — exterior finish (visible on run ends) */}
      <mesh
        position={[-(w - p) / 2, h / 2, 0]}
        material={exterior}
        castShadow={false}
      >
        <boxGeometry args={[p, h, d]} />
      </mesh>
      <mesh
        position={[(w - p) / 2, h / 2, 0]}
        material={exterior}
        castShadow={false}
      >
        <boxGeometry args={[p, h, d]} />
      </mesh>
      {/* Back — interior */}
      <mesh position={[0, h / 2, -(d - p) / 2]} material={material}>
        <boxGeometry args={[w - p * 2, h, p]} />
      </mesh>
      {/* Bottom */}
      {bottomPanels.map((panel) => (
        <mesh
          key={panel.key}
          position={[panel.x, bottomY, bottomZ]}
          material={material}
        >
          <boxGeometry args={[panel.w, p, bottomDepth]} />
        </mesh>
      ))}
      {/* Top */}
      {!openTop && (
        <mesh position={[0, h - p / 2, p / 2]} material={material}>
          <boxGeometry args={[w - p * 2, p, d - p]} />
        </mesh>
      )}
    </group>
  );
};
