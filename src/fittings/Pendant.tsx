import { mm } from "../units";
import { ROOM } from "../data/room";

type Props = {
  position: [number, number, number];
  drop: number;
  radius: number;
  height: number;
  trimColor: string;
  emissive: [number, number, number];
  glowIntensity: number;
  on: boolean;
};

export const Pendant = ({
  position,
  drop,
  radius,
  height,
  trimColor,
  emissive,
  glowIntensity,
  on,
}: Props) => {
  const ceilingY = mm(ROOM.height);
  const cordLen = Math.max(0.05, ceilingY - position[1]);

  return (
    <group position={position}>
      {/* Cord */}
      <mesh position={[0, cordLen / 2, 0]}>
        <cylinderGeometry args={[mm(3), mm(3), cordLen, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {/* Shade */}
      <mesh position={[0, -mm(height) / 2, 0]}>
        <cylinderGeometry args={[mm(radius * 0.3), mm(radius), mm(height), 24, 1, true]} />
        <meshStandardMaterial color={trimColor} side={2} roughness={0.45} />
      </mesh>
      {/* Inner glow */}
      <mesh position={[0, -mm(height) * 0.3, 0]}>
        <sphereGeometry args={[mm(radius * 0.35), 16, 12]} />
        <meshStandardMaterial
          color="#fff5e0"
          emissive={on ? emissive : "#000"}
          emissiveIntensity={on ? glowIntensity : 0}
          roughness={0.5}
          toneMapped={false}
        />
      </mesh>
      {void drop}
    </group>
  );
};
