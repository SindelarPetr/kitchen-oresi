import { Text } from "@react-three/drei";
import { ROOM } from "../../model/room";
import { useKitchen } from "../../state/useKitchen";
import { mm } from "../../model/units";

const Y = 0.015;

/** Room names and sizes lying on the floor, readable with north up. */
export const RoomLabels = () => {
  const show = useKitchen((s) => s.show.roomLabels);
  if (!show) return null;

  return (
    <group>
      {ROOM.rooms.map(({ id, label, size, labelAt: [x, z] }) => (
        <group
          key={id}
          position={[mm(x), Y, mm(z)]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <Text
            fontSize={0.2}
            color="#20252c"
            anchorX="center"
            anchorY="bottom"
          >
            {label}
          </Text>
          <Text
            position={[0, -0.05, 0]}
            fontSize={0.13}
            color="#20252c"
            fillOpacity={0.75}
            anchorX="center"
            anchorY="top"
          >
            {size}
          </Text>
        </group>
      ))}
    </group>
  );
};
