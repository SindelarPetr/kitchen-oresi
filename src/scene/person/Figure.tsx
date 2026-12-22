import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type ReactNode, type RefObject } from "react";
import { MathUtils, type Group } from "three";
import type { PersonId } from "../../model/people";
import {
  ANKLE,
  BODIES,
  EYE,
  EYE_WHITE,
  FOREARM,
  HIP,
  SHIN,
  THIGH,
  UPPER_ARM,
  type Body,
} from "./bodies";
import { person } from "./motion";

type JointRef = RefObject<Group | null>;

const Joint = ({
  at,
  joint,
  children,
}: {
  at: [number, number, number];
  joint?: JointRef;
  children: ReactNode;
}) => (
  <group ref={joint} position={at}>
    {children}
  </group>
);

const EYE_X = 0.0175;
const EYE_Y = 0.003;
const MOUTH_Y = -0.031;

const Head = ({ look }: { look: Body }) => {
  const { parts, fabric, face, eye, brow, mouth, ears } = look;
  const eyeZ = face(EYE_X, EYE_Y);
  return (
    <group>
      <mesh geometry={parts.skull} material={fabric.skin} />
      <mesh geometry={parts.hair} material={fabric.hair} />
      <mesh geometry={parts.nose} material={fabric.skin} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={EYE_WHITE} position={[s * EYE_X, EYE_Y, eyeZ - 0.0012]} rotation={[0, s * 0.35, 0]} scale={[1.55 * eye, 0.8 * eye, 0.5]}>
            <sphereGeometry args={[0.0045, 14, 10]} />
          </mesh>
          <mesh material={EYE} position={[s * EYE_X, EYE_Y, eyeZ + 0.0005]} rotation={[0, s * 0.35, 0]} scale={[eye, eye, 0.45]}>
            <sphereGeometry args={[0.0031, 12, 10]} />
          </mesh>
          <mesh
            material={fabric.hair}
            position={[s * (EYE_X + 0.0005), brow.y, face(EYE_X, brow.y)]}
            rotation={[0, s * 0.38, s * brow.tilt]}
          >
            <boxGeometry args={[...brow.size, 0.003]} />
          </mesh>
          {ears && (
            <mesh material={fabric.skin} position={[s * 0.0485, -0.003, -0.004]} rotation={[0, -s * 0.3, 0]} scale={[0.35, 1, 0.62]}>
              <sphereGeometry args={[0.0135, 14, 12]} />
            </mesh>
          )}
        </group>
      ))}
      <mesh material={fabric.lips} position={[0, MOUTH_Y, face(0, MOUTH_Y) - 0.001]} scale={[1, mouth[1], 0.35]}>
        <sphereGeometry args={[mouth[0], 16, 10]} />
      </mesh>
    </group>
  );
};

const Hand = ({ side, look }: { side: number; look: Body }) => (
  <group position={[0, -FOREARM - 0.008, 0]} scale={look.hand}>
    <mesh material={look.fabric.skin} position={[0, -0.022, 0]} scale={[0.55, 1, 1]}>
      <capsuleGeometry args={[0.0185, 0.016, 6, 14]} />
    </mesh>
    {/* Fingers, slightly curled */}
    <mesh material={look.fabric.skin} position={[0, -0.056, 0.004]} rotation={[-0.22, 0, 0]} scale={[0.5, 1, 1.15]}>
      <capsuleGeometry args={[0.0135, 0.03, 6, 12]} />
    </mesh>
    <mesh material={look.fabric.skin} position={[-side * 0.003, -0.03, 0.02]} rotation={[-0.5, 0, 0]}>
      <capsuleGeometry args={[0.0058, 0.022, 5, 10]} />
    </mesh>
  </group>
);

const Shoe = ({ look }: { look: Body }) => (
  <group position={[0, -ANKLE, 0]} scale={[look.shoe, 1, look.shoe]}>
    <group position={[0, 0, 0.026]}>
      <mesh material={look.fabric.sole} position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.04, 1.02, 0.22]}>
        <capsuleGeometry args={[0.0275, 0.098, 8, 18]} />
      </mesh>
      <mesh material={look.fabric.shoe} position={[0, 0.017, 0.002]} rotation={[Math.PI / 2 + 0.05, 0, 0]} scale={[0.96, 1, 0.62]}>
        <capsuleGeometry args={[0.0265, 0.094, 8, 18]} />
      </mesh>
      {/* Shaft around the ankle */}
      <mesh material={look.fabric.shoe} position={[0, 0.034, -0.026]} scale={[0.9, 0.8, 1.15]}>
        <sphereGeometry args={[0.029, 18, 14]} />
      </mesh>
    </group>
  </group>
);

/** Walking figure one unit tall, standing on y = 0 and facing +Z. */
export const Figure = ({ who }: { who: PersonId }) => {
  const look = BODIES[who];
  const { parts, fabric, hipX, shoulder: shoulderAt, armOut, collar, longHair } = look;
  const body = useRef<Group>(null);
  const chest = useRef<Group>(null);
  const head = useRef<Group>(null);
  const hair = useRef<Group>(null);
  const hipL = useRef<Group>(null);
  const hipR = useRef<Group>(null);
  const kneeL = useRef<Group>(null);
  const kneeR = useRef<Group>(null);
  const ankleL = useRef<Group>(null);
  const ankleR = useRef<Group>(null);
  const shoulderL = useRef<Group>(null);
  const shoulderR = useRef<Group>(null);
  const elbowL = useRef<Group>(null);
  const elbowR = useRef<Group>(null);
  const gait = useRef({ phase: 0, walk: 0, run: 0 });

  const legs = useMemo(
    () => [
      { hip: hipL, knee: kneeL, ankle: ankleL, side: 1, offset: 0 },
      { hip: hipR, knee: kneeR, ankle: ankleR, side: -1, offset: Math.PI },
    ],
    [],
  );
  const arms = useMemo(
    () => [
      { shoulder: shoulderL, elbow: elbowL, side: 1, offset: Math.PI },
      { shoulder: shoulderR, elbow: elbowR, side: -1, offset: 0 },
    ],
    [],
  );

  useFrame(({ clock }, dt) => {
    const g = gait.current;
    const t = clock.elapsedTime;
    const run = MathUtils.smoothstep(person.speed, 1.5, 2.8);
    g.walk = MathUtils.damp(g.walk, Math.min(1, person.speed / 1.1), 9, dt);
    g.run = MathUtils.damp(g.run, run, 6, dt);
    // One full cycle is two steps: about 1.4 m walking, 2.1 m running
    g.phase = (g.phase + (person.speed / (1.4 + g.run * 0.7)) * Math.PI * 2 * dt) % (Math.PI * 2);

    const swing = (0.42 + g.run * 0.26) * g.walk;
    let reach = 0;
    for (const { hip, knee, ankle, offset } of legs) {
      const p = g.phase + offset;
      // Negative turns a leg forward
      const thigh = -Math.sin(p) * swing - 0.05 * g.walk - g.run * 0.12;
      const lift = Math.max(0, Math.cos(p));
      const bend = g.walk * (0.1 + lift * (0.85 + g.run * 0.75)) + 0.02;
      if (hip.current) hip.current.rotation.x = thigh;
      if (knee.current) knee.current.rotation.x = bend;
      // Keeps the sole level on the ground, toes hang a little in the air
      if (ankle.current) ankle.current.rotation.x = -(thigh + bend) * (1 - lift * 0.65);
      reach = Math.max(reach, THIGH * Math.cos(thigh) + SHIN * Math.cos(thigh + bend));
    }

    const breath = Math.sin(t * 1.7);
    const sway = (1 - g.walk) * Math.sin(t * 0.55) * 0.012;
    if (body.current) {
      body.current.position.y = ANKLE + reach + g.run * Math.abs(Math.cos(g.phase)) * 0.012;
      body.current.position.x = sway * 0.35;
      body.current.rotation.x = g.walk * 0.03 + g.run * 0.12;
      body.current.rotation.y = -Math.sin(g.phase) * 0.08 * g.walk;
    }
    if (chest.current) {
      chest.current.rotation.y = Math.sin(g.phase) * 0.17 * g.walk;
      chest.current.scale.z = 1 + breath * 0.012;
    }
    if (head.current) {
      head.current.rotation.y =
        -Math.sin(g.phase) * 0.09 * g.walk +
        (1 - g.walk) * Math.sin(t * 0.37) * Math.sin(t * 0.13) * 0.45;
      head.current.rotation.x = -g.run * 0.1 + (1 - g.walk) * Math.sin(t * 0.29) * 0.05;
    }
    if (hair.current && head.current) {
      // Long hair lags behind the head and lifts off the back at speed
      hair.current.rotation.y = -head.current.rotation.y * 0.6;
      hair.current.rotation.x =
        -head.current.rotation.x + g.walk * 0.03 + g.run * (0.16 + Math.sin(g.phase * 2) * 0.07);
      hair.current.rotation.z = Math.sin(g.phase) * 0.05 * g.walk;
    }
    for (const { shoulder, elbow, side, offset } of arms) {
      const p = g.phase + offset;
      if (shoulder.current) {
        shoulder.current.rotation.x = -Math.sin(p) * swing * 0.85 + 0.04 + g.run * 0.15;
        shoulder.current.rotation.z = side * (armOut + breath * 0.005);
      }
      if (elbow.current) {
        elbow.current.rotation.x =
          -(0.16 + g.walk * 0.16 + g.run * 1.05) - Math.max(0, Math.sin(p)) * 0.3 * g.walk;
      }
    }
  });

  return (
    <group ref={body} position={[0, HIP, 0]}>
      <mesh geometry={parts.pelvis} material={fabric.trousers} />
      <group ref={chest}>
        <mesh geometry={parts.torso} material={fabric.shirt} />
        <mesh
          material={fabric.shirt}
          position={[0, collar[2], -0.006]}
          rotation={[Math.PI / 2 + 0.12, 0, 0]}
          scale={[collar[0], collar[1], 0.036]}
        >
          <torusGeometry args={[1, 0.11, 10, 32]} />
        </mesh>
        <mesh geometry={parts.neck} material={fabric.skin} />
        <Joint at={[0, look.head.y, 0.008]} joint={head}>
          <group scale={look.head.scale}>
            <Head look={look} />
            {longHair && (
              <group ref={hair}>
                <mesh geometry={longHair} material={fabric.hair} />
              </group>
            )}
          </group>
        </Joint>
        {arms.map(({ shoulder, elbow, side }) => (
          <Joint key={side} at={[side * shoulderAt[0], shoulderAt[1], 0]} joint={shoulder}>
            <mesh geometry={parts.sleeve} material={fabric.shirt} />
            <mesh geometry={parts.upperArm} material={fabric.skin} />
            <Joint at={[0, -UPPER_ARM, 0]} joint={elbow}>
              <mesh geometry={parts.forearm} material={fabric.skin} />
              <Hand side={side} look={look} />
            </Joint>
          </Joint>
        ))}
      </group>
      {legs.map(({ hip, knee, ankle, side }) => (
        <Joint key={side} at={[side * hipX, 0, 0]} joint={hip}>
          <mesh geometry={parts.thigh} material={fabric.trousers} />
          <Joint at={[0, -THIGH, 0]} joint={knee}>
            <mesh geometry={parts.shin} material={fabric.trousers} />
            <Joint at={[0, -SHIN, 0]} joint={ankle}>
              <Shoe look={look} />
            </Joint>
          </Joint>
        </Joint>
      ))}
    </group>
  );
};
