import { mm } from "../units";

type Props = {
  position: [number, number, number];
  radius: number;
  trimColor: string;
  emissive: [number, number, number];
  glowIntensity: number;
  on: boolean;
};

export const DownlightTrim = ({
  position,
  radius,
  trimColor,
  emissive,
  glowIntensity,
  on,
}: Props) => (
  <group position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[mm(radius * 0.45), mm(radius), 32]} />
      <meshStandardMaterial color={trimColor} roughness={0.4} metalness={0.3} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -mm(2), 0]}>
      <circleGeometry args={[mm(radius * 0.45), 24]} />
      <meshStandardMaterial
        color="#fff8e8"
        emissive={on ? emissive : "#000"}
        emissiveIntensity={on ? glowIntensity : 0}
        roughness={0.4}
        toneMapped={false}
      />
    </mesh>
  </group>
);
