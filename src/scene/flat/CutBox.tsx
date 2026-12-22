import type { ReactNode } from "react";

type Props = {
  position: [number, number, number];
  size: [number, number, number];
  /** Cut height in the parent group's space (m). */
  top: number;
  renderOrder?: number;
  children: ReactNode;
};

/** Box sliced off at `top`, so doors and windows follow a lowered wall. */
export const CutBox = ({
  position: [x, y, z],
  size: [w, h, d],
  top,
  renderOrder,
  children,
}: Props) => {
  const y0 = y - h / 2;
  const y1 = Math.min(y + h / 2, top);
  if (y1 - y0 < 0.0005) return null;
  return (
    <mesh position={[x, (y0 + y1) / 2, z]} renderOrder={renderOrder}>
      <boxGeometry args={[w, y1 - y0, d]} />
      {children}
    </mesh>
  );
};
