import { Text, Line } from "@react-three/drei";
import { useResolvedScene } from "../layout/useResolvedScene";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";

export const DimensionChain = () => {
  const show = useKitchen((s) => s.show.dimensions || s.forcedDimensions);
  const scene = useResolvedScene();
  if (!show) return null;

  return (
    <group>
      {scene.dimensions.map((chain) =>
        chain.segments.map((seg, i) => {
          const from = [mm(seg.from[0]), mm(seg.from[1]), mm(seg.from[2])] as [
            number,
            number,
            number,
          ];
          const to = [mm(seg.to[0]), mm(seg.to[1]), mm(seg.to[2])] as [
            number,
            number,
            number,
          ];
          const mid: [number, number, number] = [
            (from[0] + to[0]) / 2,
            (from[1] + to[1]) / 2 + 0.04,
            (from[2] + to[2]) / 2,
          ];
          return (
            <group key={`${chain.id}-${i}`}>
              <Line points={[from, to]} color="#222" lineWidth={1.5} />
              <Text
                position={mid}
                fontSize={0.08}
                color="#111"
                anchorX="center"
                anchorY="bottom"
                outlineWidth={0.004}
                outlineColor="#fff"
              >
                {seg.label}
              </Text>
            </group>
          );
        }),
      )}
    </group>
  );
};
