import { useMemo } from "react";
import {
  ExtrudeGeometry,
  Shape,
  type Material,
} from "three";
import { HANDLES, type HandleId } from "../../catalog";
import { mm, PANEL } from "../../units";

type Props = {
  handleId: HandleId;
  position: [number, number, number];
  rotation?: [number, number, number];
  length?: number;
};

/** Milled J-channel height (metres) — fronts shorten by this on the pull edge. */
export const J_PULL_H = mm(30);

/**
 * Integrated J-pull: same finish as the door, profile milled into the pull edge.
 * Place at the top of the shortened slab (local y = 0 at the join); use
 * `edge="bottom"` + scale to flip for wall units.
 */
export const JPull = ({
  width,
  material,
  edge = "top",
}: {
  width: number;
  material: Material;
  edge?: "top" | "bottom";
}) => {
  const geometry = useMemo(() => {
    const T = mm(PANEL);
    const H = J_PULL_H;
    const lip = mm(9);
    const cd = mm(14);
    const zFront = T;
    const zChannel = T - cd;

    // Shape in (door-Z, door-Y): solid J cross-section, y=0 joins the slab.
    const shape = new Shape();
    shape.moveTo(0, 0);
    shape.lineTo(zFront, 0);
    shape.lineTo(zFront, lip);
    // Front lip rolls back into the finger channel
    shape.bezierCurveTo(
      zFront,
      lip + mm(4),
      zChannel + mm(5),
      lip + mm(2),
      zChannel,
      lip - mm(1),
    );
    shape.lineTo(zChannel, H - mm(2));
    shape.quadraticCurveTo(zChannel, H, zChannel - mm(2), H);
    shape.lineTo(0, H);
    shape.lineTo(0, 0);

    const geo = new ExtrudeGeometry(shape, {
      depth: width,
      // Bevel + a 1 m extrusion can produce empty geometry on some GPUs
      bevelEnabled: width < 0.9,
      bevelThickness: mm(1.2),
      bevelSize: mm(1.2),
      bevelSegments: 2,
      curveSegments: 12,
    });
    // (doorZ, doorY, along) → (along, doorY, doorZ), centred on width
    geo.rotateY(-Math.PI / 2);
    geo.translate(width / 2, 0, 0);
    return geo;
  }, [width]);

  return (
    <mesh
      geometry={geometry}
      material={material}
      scale={[1, edge === "bottom" ? -1 : 1, 1]}
      castShadow={false}
    />
  );
};

export const Handle = ({
  handleId,
  position,
  rotation = [0, 0, 0],
  length = 128,
}: Props) => {
  if (handleId === "handleless" || handleId === "j-pull") return null;
  const def = HANDLES[handleId];

  return (
    <group position={position} rotation={rotation}>
      {handleId === "knob" ? (
        <mesh>
          <sphereGeometry args={[mm(12), 16, 12]} />
          <meshStandardMaterial
            color={def.color}
            metalness={def.metalness}
            roughness={def.roughness}
          />
        </mesh>
      ) : handleId === "edge-pull" ? (
        <mesh>
          <boxGeometry args={[mm(length), mm(8), mm(12)]} />
          <meshStandardMaterial
            color={def.color}
            metalness={def.metalness}
            roughness={def.roughness}
          />
        </mesh>
      ) : (
        <>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[mm(5), mm(5), mm(length), 12]} />
            <meshStandardMaterial
              color={def.color}
              metalness={def.metalness}
              roughness={def.roughness}
            />
          </mesh>
          <mesh
            position={[-mm(length) / 2 + mm(4), 0, -mm(10)]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[mm(4), mm(4), mm(20), 8]} />
            <meshStandardMaterial
              color={def.color}
              metalness={def.metalness}
              roughness={def.roughness}
            />
          </mesh>
          <mesh
            position={[mm(length) / 2 - mm(4), 0, -mm(10)]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[mm(4), mm(4), mm(20), 8]} />
            <meshStandardMaterial
              color={def.color}
              metalness={def.metalness}
              roughness={def.roughness}
            />
          </mesh>
        </>
      )}
    </group>
  );
};
