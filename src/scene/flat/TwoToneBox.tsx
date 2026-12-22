import { CutBox } from "./CutBox";

/** Window and loggia door profiles: white in the room, anthracite outside. */
const FRAME_INSIDE = "#f3f4f5";
export const FRAME_OUTSIDE = "#2c2f33";

type Props = {
  position: [number, number, number];
  size: [number, number, number];
  /** Cut height in the parent group's space (m). */
  top: number;
};

/** Frame profile split through its depth; local +Z is the room side. */
export const TwoToneBox = ({ position: [x, y, z], size: [w, h, d], top }: Props) => (
  <>
    <CutBox position={[x, y, z + d / 4]} size={[w, h, d / 2]} top={top}>
      <meshStandardMaterial color={FRAME_INSIDE} roughness={0.45} />
    </CutBox>
    <CutBox position={[x, y, z - d / 4]} size={[w, h, d / 2]} top={top}>
      <meshStandardMaterial color={FRAME_OUTSIDE} roughness={0.5} />
    </CutBox>
  </>
);
