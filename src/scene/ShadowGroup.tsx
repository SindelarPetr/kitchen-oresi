import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Group, Material, Mesh, MeshStandardMaterial } from "three";
import { useKitchen } from "../state/useKitchen";

type Props = { children: ReactNode };

/**
 * Marks opaque meshes for shadow casting/receiving when Shadows is on.
 * Skips translucent materials (glass, faded walls mid-fade).
 */
export const ShadowGroup = ({ children }: Props) => {
  const enabled = useKitchen((s) => s.show.contactShadows);
  const ref = useRef<Group>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = (
        Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      ).filter(Boolean) as Material[];
      if (mats.length === 0) return;
      const translucent = mats.some((m) => {
        const std = m as MeshStandardMaterial;
        return Boolean(std.transparent && std.opacity < 0.99);
      });
      // Outlines / helper lines often lack proper shadow shaders — skip non-standard
      if (mesh.type === "LineSegments" || mesh.type === "Line") return;
      mesh.castShadow = enabled && !translucent;
      mesh.receiveShadow = enabled && !translucent;
    });
  });

  return <group ref={ref}>{children}</group>;
};
