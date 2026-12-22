import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import type { Group, Material, Mesh, Object3D } from "three";
import { useKitchen } from "../../state/useKitchen";
import { person } from "../person/motion";

type Props = { children: ReactNode };

const isGlassy = (material: Material | Material[]) =>
  [material].flat().some((m) => m.transparent && m.opacity < 0.99);

/** True when something had to be changed. */
const mark = (root: Object3D, on: boolean): boolean => {
  let changed = false;
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const solid = on && !isGlassy(mesh.material);
    if (mesh.castShadow === solid && mesh.receiveShadow === solid) return;
    mesh.castShadow = solid;
    mesh.receiveShadow = solid;
    changed = true;
  });
  return changed;
};

/** Seconds between looks for parts that have appeared since. */
const EVERY = 0.4;
/** Seconds that doors, drawers and the desk may still move after a click or a step. */
const SETTLE = 2;

/**
 * Lets everything solid inside cast and receive shadows. Drawing them costs as
 * much as the picture itself, so they are only redrawn while something moves.
 */
export const ShadowGroup = ({ children }: Props) => {
  const enabled = useKitchen((s) => s.show.contactShadows);
  const ref = useRef<Group>(null);
  const wait = useRef(0);
  const moving = useRef(SETTLE);
  const stood = useRef("");
  const shadowMap = useThree((s) => s.gl.shadowMap);

  useEffect(() => {
    shadowMap.autoUpdate = false;
    const stop = useKitchen.subscribe(() => {
      moving.current = SETTLE;
      wait.current = 0;
    });
    return () => {
      stop();
      shadowMap.autoUpdate = true;
    };
  }, [shadowMap]);

  // Walls, doors and furniture come and go without this component noticing
  useFrame((_, dt) => {
    const stands = `${person.x} ${person.z} ${person.heading}`;
    if (stands !== stood.current) moving.current = SETTLE;
    stood.current = stands;
    moving.current -= dt;
    if (moving.current > 0) shadowMap.needsUpdate = true;

    wait.current -= dt;
    if (wait.current > 0 || !ref.current) return;
    wait.current = EVERY;
    if (mark(ref.current, enabled)) shadowMap.needsUpdate = true;
  });

  return <group ref={ref}>{children}</group>;
};
