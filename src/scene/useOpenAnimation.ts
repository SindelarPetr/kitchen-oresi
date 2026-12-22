import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { useKitchen } from "../state/useKitchen";

type Motion = {
  axis: "x" | "y";
  /** Open angle in radians. */
  angle: number;
};

type Options = {
  /** Follows "Open all" (default true). */
  withAll?: boolean;
  /** Extra reason to be open, read every frame. */
  alsoOpen?: () => boolean;
};

const isOpen = (id: string, { withAll = true, alsoOpen }: Options = {}) => {
  const { open } = useKitchen.getState();
  if (alsoOpen?.()) return true;
  return open[id] ?? (withAll && Boolean(open.__all));
};

/** Swings a group between closed and `angle`. */
export const useOpenRotation = (id: string, { axis, angle }: Motion, options: Options = {}) => {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = isOpen(id, options) ? angle : 0;
    ref.current.rotation[axis] = MathUtils.damp(ref.current.rotation[axis], target, 8, dt);
  });
  return ref;
};

/** Slides a drawer out by `distance` metres. */
export const useOpenSlide = (id: string, distance: number) => {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = isOpen(id) ? distance : 0;
    ref.current.position.z = MathUtils.damp(ref.current.position.z, target, 8, dt);
  });
  return ref;
};
