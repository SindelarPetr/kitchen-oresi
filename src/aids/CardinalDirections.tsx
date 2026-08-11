import { Text } from "@react-three/drei";
import { ROOM } from "../data/room";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";

const PAD = 280; // mm outside the bounding box
const Y = 0.02;

type Label = {
  text: string;
  x: number;
  z: number;
};

/**
 * Plan orientation: +X east, +Z south (z = 0 at the north extent).
 * Labels sit just outside the room bounding box.
 */
const labels = (): Label[] => {
  const { width: W, depth: D } = ROOM;
  return [
    { text: "N", x: W / 2, z: -PAD },
    { text: "S", x: W / 2, z: D + PAD },
    { text: "E", x: W + PAD, z: D / 2 },
    { text: "W", x: -PAD, z: D / 2 },
  ];
};

export const CardinalDirections = () => {
  const show = useKitchen((s) => s.show.cardinals);
  if (!show) return null;

  return (
    <group>
      {labels().map(({ text, x, z }) => (
        <Text
          key={text}
          position={[mm(x), Y, mm(z)]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.28}
          color="#2a3038"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.012}
          outlineColor="#f4f1ea"
          letterSpacing={0.04}
        >
          {text}
        </Text>
      ))}
      {/* Small north marker at room centre */}
      <group position={[mm(ROOM.width / 2), Y + 0.001, mm(ROOM.depth / 2)]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[mm(90), mm(110), 48]} />
          <meshStandardMaterial
            color="#2a3038"
            transparent
            opacity={0.22}
            roughness={1}
            metalness={0}
          />
        </mesh>
        {/* Arrow shaft toward −Z (north) */}
        <mesh position={[0, 0.001, mm(-40)]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[mm(16), mm(90)]} />
          <meshStandardMaterial
            color="#2a3038"
            transparent
            opacity={0.35}
            roughness={1}
            metalness={0}
          />
        </mesh>
        <Text
          position={[0, 0.002, mm(-120)]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.1}
          color="#2a3038"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.006}
          outlineColor="#f4f1ea"
        >
          N
        </Text>
      </group>
    </group>
  );
};
