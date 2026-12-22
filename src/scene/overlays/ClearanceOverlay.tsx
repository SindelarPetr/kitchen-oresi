import { Text } from "@react-three/drei";
import { FURNISHED_WALKWAYS } from "../../model/furniture";
import { WALKWAYS } from "../../model/kitchenGeometry";
import { useKitchen } from "../../state/useKitchen";
import { MIN_WALKWAY, mm } from "../../model/units";

export const ClearanceOverlay = () => {
  const show = useKitchen((s) => s.show.clearances);
  const furnished = useKitchen((s) => s.show.furniture);
  if (!show) return null;

  return (
    <group>
      {(furnished ? FURNISHED_WALKWAYS : WALKWAYS).map((gap) => {
        const color =
          gap.width >= MIN_WALKWAY
            ? "#3dd68c"
            : gap.width >= 800
              ? "#f5a524"
              : "#e5484d";
        const midX = (gap.from[0] + gap.to[0]) / 2;
        const midZ = (gap.from[1] + gap.to[1]) / 2;
        const dx = gap.to[0] - gap.from[0];
        const dz = gap.to[1] - gap.from[1];
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        return (
          <group key={gap.id} position={[mm(midX), 0.02, mm(midZ)]}>
            <mesh rotation={[-Math.PI / 2, 0, -angle]}>
              <planeGeometry args={[mm(120), mm(len)]} />
              <meshBasicMaterial color={color} transparent opacity={0.35} />
            </mesh>
            <Text
              position={[0, 0.05, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.12}
              color={color}
              anchorX="center"
              anchorY="middle"
            >
              {Math.round(gap.width)} mm
            </Text>
          </group>
        );
      })}
    </group>
  );
};
