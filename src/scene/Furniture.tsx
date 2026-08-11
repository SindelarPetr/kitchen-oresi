import { FURNITURE } from "../catalog";
import { ROOM } from "../data/room";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";

const Table = ({
  width,
  depth,
  height,
  color,
}: {
  width: number;
  depth: number;
  height: number;
  color: string;
}) => (
  <group>
    <mesh position={[0, mm(height) - mm(20), 0]}>
      <boxGeometry args={[mm(width), mm(40), mm(depth)]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    {[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].map(([x, z], i) => (
      <mesh
        key={i}
        position={[
          (x * mm(width)) / 2 - x * mm(40),
          mm(height) / 2 - mm(20),
          (z * mm(depth)) / 2 - z * mm(40),
        ]}
      >
        <boxGeometry args={[mm(40), mm(height) - mm(40), mm(40)]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
    ))}
  </group>
);

const Chair = ({
  width,
  depth,
  height,
  seatHeight = 450,
  color,
}: {
  width: number;
  depth: number;
  height: number;
  seatHeight?: number;
  color: string;
}) => (
  <group>
    <mesh position={[0, mm(seatHeight), 0]}>
      <boxGeometry args={[mm(width), mm(30), mm(depth * 0.85)]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
    <mesh position={[0, mm((height + seatHeight) / 2), -mm(depth) / 2 + mm(20)]}>
      <boxGeometry args={[mm(width), mm(height - seatHeight), mm(30)]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
    {[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ].map(([x, z], i) => (
      <mesh
        key={i}
        position={[
          (x * mm(width)) / 2 - x * mm(30),
          mm(seatHeight) / 2,
          (z * mm(depth)) / 2 - z * mm(30),
        ]}
      >
        <boxGeometry args={[mm(28), mm(seatHeight), mm(28)]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
    ))}
  </group>
);

export const Furniture = () => {
  const show = useKitchen((s) => s.show.furniture);
  if (!show) return null;

  return (
    <group>
      {ROOM.furniture.map((f) => {
        const def = FURNITURE[f.catalog as keyof typeof FURNITURE];
        if (!def) return null;
        return (
          <group
            key={f.id}
            position={[mm(f.position[0]), 0, mm(f.position[1])]}
            rotation={[0, f.rotationY ?? 0, 0]}
          >
            {f.catalog === "dining-table" ? (
              <Table
                width={def.size.width}
                depth={def.size.depth}
                height={def.size.height}
                color={def.color}
              />
            ) : (
              <Chair
                width={def.size.width}
                depth={def.size.depth}
                height={def.size.height}
                seatHeight={def.seatHeight}
                color={def.color}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};
