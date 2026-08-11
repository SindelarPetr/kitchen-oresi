import type { Material } from "three";
import { FRONT_GAP, mm } from "../../units";

type Props = {
  width: number;
  height: number;
  depth: number;
  /** Horizontal reveal strips from the carcass floor (mm), e.g. mid/top door split. */
  crossAtMm?: number[];
  /** Back-panel colour (drawer interior by default). */
  material: Material;
};

const Strip = ({
  args,
  position,
  material,
}: {
  args: [number, number];
  position: [number, number, number];
  material: Material;
}) => (
  <mesh position={position} material={material}>
    <planeGeometry args={args} />
  </mesh>
);

/**
 * Reveal frame just behind the fronts — edge strips only so the
 * interior (shelves, carcass) stays visible when a door is open.
 */
export const RevealBacking = ({
  width,
  height,
  depth,
  crossAtMm = [],
  material,
}: Props) => {
  const w = mm(width);
  const h = mm(height);
  const z = mm(depth) / 2 - mm(0.8);
  const strip = mm(FRONT_GAP + 3);

  return (
    <group position={[0, h / 2, z]}>
      <Strip
        args={[strip, h]}
        position={[-(w - strip) / 2, 0, 0]}
        material={material}
      />
      <Strip
        args={[strip, h]}
        position={[(w - strip) / 2, 0, 0]}
        material={material}
      />
      <Strip
        args={[w - strip * 2, strip]}
        position={[0, (h - strip) / 2, 0]}
        material={material}
      />
      <Strip
        args={[w - strip * 2, strip]}
        position={[0, -(h - strip) / 2, 0]}
        material={material}
      />
      {crossAtMm.map((yMm, i) => (
        <Strip
          key={i}
          args={[w - strip * 2, strip]}
          position={[0, mm(yMm) - h / 2, 0]}
          material={material}
        />
      ))}
    </group>
  );
};
