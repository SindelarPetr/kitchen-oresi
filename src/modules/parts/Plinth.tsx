import { mm } from "../../units";

type Props = {
  width: number;
  depth: number;
  height: number;
};

export const Plinth = ({ width, depth, height }: Props) => (
  <mesh position={[0, mm(height) / 2, 0]}>
    <boxGeometry args={[mm(width), mm(height), mm(depth)]} />
    <meshStandardMaterial color="#e4e4e0" roughness={0.85} />
  </mesh>
);
