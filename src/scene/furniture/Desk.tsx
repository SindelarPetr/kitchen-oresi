import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode } from "react";
import type { Group } from "three";
import { DESK } from "../../model/furniture";
import { mm } from "../../model/units";
import { useKitchen } from "../../state/useKitchen";
import { loft, roundedRect } from "../fixtures/loft";
import { MappedBox } from "../kitchen/MappedBox";
import { BLACK_PLASTIC, WHITE_STEEL, useDeskOak } from "./finishes";
import { SelectedOutline } from "./SelectedOutline";

/** Quicker than the real 50 mm/s, m/s. */
const LIFT_SPEED = 0.22;
const LEGS = [-620, 620];
const MIDDLE = DESK.depth / 2;
/** Top of the fixed lower tube. */
const TUBE_TOP = 545;
const TUBE_LENGTH = 500;
/** Steel between the top and the legs. */
const BEAM = 45;

const tube = (width: number, depth: number, from: number, to: number) => {
  const outline = roundedRect(width, -depth / 2, depth / 2, 6);
  return loft([
    { y: from, outline },
    { y: to, outline },
  ]);
};

const foot = () => {
  const half = DESK.foot / 2;
  return loft([
    { y: 12, outline: roundedRect(82, -half, half, 5) },
    { y: 20, outline: roundedRect(82, -half, half, 5) },
    { y: 46, outline: roundedRect(74, -half + 60, half - 60, 5) },
  ]);
};

const bracket = () =>
  loft([
    { y: -BEAM - DESK.top, outline: roundedRect(60, -240, 240, 4) },
    { y: -20 - DESK.top, outline: roundedRect(60, -350, 350, 4) },
    { y: -DESK.top, outline: roundedRect(60, -350, 350, 4) },
  ]);

/** Sit-stand desk; `children` stand on its top and ride with it. */
export const Desk = ({ children }: { children?: ReactNode }) => {
  const oak = useDeskOak();
  const parts = useMemo(
    () => ({
      foot: foot(),
      outer: tube(66, 96, 40, TUBE_TOP),
      middle: tube(58, 88, -TUBE_LENGTH, 0),
      inner: tube(50, 80, -TUBE_LENGTH - BEAM - DESK.top, -BEAM - DESK.top),
      bracket: bracket(),
    }),
    [],
  );
  const top = useRef<Group>(null);
  const middle = useRef<Group>(null);
  const height = useRef<number | null>(null);

  useFrame((_, dt) => {
    const goal = mm(useKitchen.getState().deskRaised ? DESK.standing : DESK.sitting);
    const now = height.current ?? goal;
    const step = Math.min(Math.abs(goal - now), LIFT_SPEED * Math.min(dt, 0.05));
    const next = now + Math.sign(goal - now) * step;
    height.current = next;
    if (top.current) top.current.position.y = next;
    // The middle tube comes out half as far as the top one
    if (middle.current) {
      middle.current.position.y = (mm(TUBE_TOP) + next - mm(BEAM + DESK.top)) / 2;
    }
  });

  return (
    <group>
      {LEGS.map((x) => (
        <group key={x} position={[mm(x), 0, mm(MIDDLE)]}>
          <mesh geometry={parts.foot} material={WHITE_STEEL} />
          <mesh geometry={parts.outer} material={WHITE_STEEL} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, mm(6), s * mm(DESK.foot / 2 - 50)]} material={BLACK_PLASTIC}>
              <cylinderGeometry args={[mm(22), mm(22), mm(12), 20]} />
            </mesh>
          ))}
        </group>
      ))}
      <group ref={middle}>
        {LEGS.map((x) => (
          <mesh
            key={x}
            position={[mm(x), 0, mm(MIDDLE)]}
            geometry={parts.middle}
            material={WHITE_STEEL}
          />
        ))}
      </group>
      <group ref={top}>
        <group position={[0, -mm(DESK.top) / 2, mm(DESK.depth) / 2]}>
          <MappedBox
            size={[mm(DESK.width), mm(DESK.top), mm(DESK.depth)]}
            decorAt={[0, 0]}
            material={oak}
          />
          {/* A hair smaller, only to carry the outline */}
          <mesh>
            <boxGeometry
              args={[mm(DESK.width) - 0.001, mm(DESK.top) - 0.001, mm(DESK.depth) - 0.001]}
            />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            <SelectedOutline id="desk" />
          </mesh>
        </group>
        {LEGS.map((x) => (
          <group key={x} position={[mm(x), 0, mm(MIDDLE)]}>
            <mesh geometry={parts.inner} material={WHITE_STEEL} />
            <mesh geometry={parts.bracket} material={WHITE_STEEL} />
          </group>
        ))}
        <mesh position={[0, -mm(DESK.top + BEAM / 2), mm(MIDDLE)]} material={WHITE_STEEL}>
          <boxGeometry args={[mm(LEGS[1] - LEGS[0]), mm(BEAM - 6), mm(90)]} />
        </mesh>
        {/* Height control */}
        <group position={[mm(780), -mm(DESK.top + 16), mm(DESK.depth - 38)]} rotation={[0.3, 0, 0]}>
          <mesh material={BLACK_PLASTIC}>
            <boxGeometry args={[mm(120), mm(24), mm(66)]} />
          </mesh>
          <mesh position={[mm(-12), 0, mm(33.5)]}>
            <planeGeometry args={[mm(26), mm(9)]} />
            <meshBasicMaterial color="#7fd8e6" />
          </mesh>
        </group>
        {children}
      </group>
    </group>
  );
};
