import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Group, Mesh } from "three";
import { useKitchen } from "../../state/useKitchen";
import { PEOPLE } from "../../model/people";
import { mm } from "../../model/units";
import { Figure } from "./Figure";
import { furnish, person, stepPerson } from "./motion";
import { usePersonKeys } from "./usePersonKeys";

const GREEN = "#35d07f";
/** Long frames (a tab coming back) must not throw the person across the room. */
const MAX_STEP = 0.05;

/** The person to walk around with: click the floor, or use WASD / arrows. */
export const Person = () => {
  const show = useKitchen((s) => s.show.human);
  const furnished = useKitchen((s) => s.show.furniture);
  useEffect(() => furnish(furnished), [furnished]);
  return show ? <WalkingPerson /> : null;
};

const WalkingPerson = () => {
  const who = useKitchen((s) => s.who);
  const height = mm(PEOPLE[who].height);
  const root = useRef<Group>(null);
  const diamond = useRef<Mesh>(null);
  const target = useRef<Group>(null);
  const steer = usePersonKeys();

  useFrame(({ clock }, dt) => {
    stepPerson(Math.min(dt, MAX_STEP), steer());
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.position.set(person.x, 0, person.z);
      root.current.rotation.y = person.heading;
    }
    if (diamond.current) {
      diamond.current.rotation.y = t * 1.2 - person.heading;
      diamond.current.position.y = height + 0.2 + Math.sin(t * 2) * 0.012;
    }
    if (target.current) {
      const end = person.path.at(-1);
      target.current.visible = end !== undefined;
      if (end) target.current.position.set(end[0], 0.012, end[1]);
      target.current.scale.setScalar(1 + Math.sin(t * 6) * 0.07);
    }
  });

  return (
    <>
      <group ref={root} position={[person.x, 0, person.z]}>
        {/* Soft contact shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <circleGeometry args={[height * 0.13, 28]} />
          <meshBasicMaterial color="#101214" transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <group scale={height}>
          <Figure who={who} />
        </group>
        <mesh ref={diamond} scale={[0.6, 1, 0.6]}>
          <octahedronGeometry args={[0.085]} />
          <meshStandardMaterial
            color={GREEN}
            emissive={GREEN}
            emissiveIntensity={0.45}
            roughness={0.25}
            flatShading
          />
        </mesh>
      </group>
      <group ref={target} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.13, 0.17, 36]} />
          <meshBasicMaterial color={GREEN} transparent opacity={0.9} depthWrite={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 24]} />
          <meshBasicMaterial color={GREEN} transparent opacity={0.9} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
};
