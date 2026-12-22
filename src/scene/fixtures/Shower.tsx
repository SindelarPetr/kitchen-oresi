import { useMemo } from "react";
import { CatmullRomCurve3, DoubleSide, TubeGeometry, Vector3 } from "three";
import type { FixtureOf } from "../../model/fixtures";
import { mm } from "../../model/units";
import { Ceramic, Chrome } from "./finishes";

const TRAY_RIM = 40;
const TRAY_FLOOR = 35;
const GLASS = 8;

type Triple = [number, number, number];

const Bar = ({ at, size }: { at: Triple; size: Triple }) => (
  <mesh position={[mm(at[0]), mm(at[1]), mm(at[2])]}>
    <boxGeometry args={[mm(size[0]), mm(size[1]), mm(size[2])]} />
    <Chrome />
  </mesh>
);

const Pane = ({ width, height }: { width: number; height: number }) => (
  <mesh renderOrder={2}>
    <boxGeometry args={[mm(width), mm(height), mm(GLASS)]} />
    <meshPhysicalMaterial
      color="#d3ecec"
      transparent
      opacity={0.24}
      roughness={0.05}
      metalness={0}
      depthWrite={false}
      side={DoubleSide}
      envMapIntensity={1.1}
    />
  </mesh>
);

/** Walk-in front: one fixed pane, held by profiles on the wall and the tray only. */
const ShowerGlass = ({ fixture }: { fixture: FixtureOf<"shower"> }) => {
  const { width, depth, height, glassTop, pane } = fixture;
  const z = depth - TRAY_RIM / 2;
  const glass = glassTop - height;
  const y = height + glass / 2;
  const start = -width / 2;
  return (
    <group>
      <group position={[mm(start + pane / 2), mm(y), mm(z)]}>
        <Pane width={pane} height={glass} />
      </group>
      <Bar at={[start + 8, y, z]} size={[16, glass, 22]} />
      <Bar at={[start + pane / 2, height + 5, z]} size={[pane, 10, 18]} />
    </group>
  );
};

export const Shower = ({ fixture }: { fixture: FixtureOf<"shower"> }) => {
  const { width, depth, height } = fixture;
  const rims: Array<[number, number, number, number]> = [
    [0, TRAY_RIM / 2, width, TRAY_RIM],
    [0, depth - TRAY_RIM / 2, width, TRAY_RIM],
    [-(width - TRAY_RIM) / 2, depth / 2, TRAY_RIM, depth - TRAY_RIM * 2],
    [(width - TRAY_RIM) / 2, depth / 2, TRAY_RIM, depth - TRAY_RIM * 2],
  ];
  return (
    <group>
      <mesh position={[0, mm(TRAY_FLOOR / 2), mm(depth / 2)]}>
        <boxGeometry args={[mm(width - 4), mm(TRAY_FLOOR), mm(depth - 4)]} />
        <Ceramic />
      </mesh>
      {rims.map(([x, z, w, d], i) => (
        <mesh key={i} position={[mm(x), mm(height / 2), mm(z)]}>
          <boxGeometry args={[mm(w), mm(height), mm(d)]} />
          <Ceramic />
        </mesh>
      ))}
      {/* Drain in the middle, close to the back wall */}
      <mesh position={[0, mm(TRAY_FLOOR + 3), mm(140)]}>
        <cylinderGeometry args={[mm(55), mm(55), mm(6), 28]} />
        <Chrome />
      </mesh>
      <ShowerGlass fixture={fixture} />
    </group>
  );
};

const MIXER_LENGTH = 290;
const MIXER_Z = 62;
/** Rain head above the floor, and how far it reaches from the wall. */
const HEAD_Y = 2080;
const HEAD_REACH = 390;
const HEAD_RADIUS = 125;
const BEND = 60;
/** Holder of the hand shower above the floor. */
const HAND_Y = 1680;

const tube = (points: Triple[], radius: number, segments = 48) =>
  new TubeGeometry(
    new CatmullRomCurve3(
      points.map((p) => new Vector3(...p.map(mm))),
      false,
      "centripetal",
    ),
    segments,
    mm(radius),
    12,
  );

/** Thermostatic mixer, riser with a rain head, and a hand shower on a hose. */
export const ShowerMixer = ({ fixture }: { fixture: FixtureOf<"shower-mixer"> }) => {
  const top = HEAD_Y - fixture.y + 45;
  const hand = HAND_Y - fixture.y;
  const [riser, hose] = useMemo(
    () => [
      tube(
        [
          [0, 15, MIXER_Z],
          [0, top - BEND - 200, MIXER_Z],
          [0, top - BEND, MIXER_Z],
          [0, top - BEND * 0.3, MIXER_Z + BEND * 0.3],
          [0, top, MIXER_Z + BEND],
          [0, top, HEAD_REACH - BEND],
          [0, top - BEND * 0.15, HEAD_REACH - BEND * 0.25],
          [0, top - 40, HEAD_REACH],
        ],
        11,
        96,
      ),
      tube(
        [
          [0, -30, MIXER_Z],
          [6, -170, MIXER_Z + 12],
          [48, -330, MIXER_Z + 30],
          [96, -200, MIXER_Z + 36],
          [90, 120, MIXER_Z + 40],
          [50, hand - 190, MIXER_Z + 52],
          [36, hand - 90, MIXER_Z + 58],
        ],
        7,
        72,
      ),
    ],
    [top, hand],
  );
  return (
    <group position={[0, mm(fixture.y), 0]}>
      <mesh position={[0, 0, mm(MIXER_Z)]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[mm(20), mm(20), mm(MIXER_LENGTH - 100), 20]} />
        <Chrome />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh
            position={[mm((s * (MIXER_LENGTH - 50)) / 2), 0, mm(MIXER_Z)]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[mm(24), mm(24), mm(50), 20]} />
            <Chrome />
          </mesh>
          <mesh position={[mm(s * 75), 0, mm(MIXER_Z / 2)]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[mm(14), mm(26), mm(MIXER_Z), 20]} />
            <Chrome />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -mm(28), mm(MIXER_Z)]}>
        <cylinderGeometry args={[mm(10), mm(10), mm(24), 14]} />
        <Chrome />
      </mesh>
      <mesh geometry={riser}>
        <Chrome />
      </mesh>
      {/* Wall bracket near the top of the riser */}
      <mesh position={[0, mm(top - BEND - 90), mm(MIXER_Z / 2)]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[mm(9), mm(20), mm(MIXER_Z), 16]} />
        <Chrome />
      </mesh>
      <mesh position={[0, mm(HEAD_Y - fixture.y), mm(HEAD_REACH)]}>
        <cylinderGeometry args={[mm(HEAD_RADIUS - 12), mm(HEAD_RADIUS), mm(12), 40]} />
        <Chrome />
      </mesh>
      <mesh position={[mm(18), mm(hand), mm(MIXER_Z + 14)]}>
        <boxGeometry args={[mm(46), mm(34), mm(34)]} />
        <Chrome />
      </mesh>
      <group position={[mm(36), mm(hand), mm(MIXER_Z + 60)]} rotation={[0.35, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[mm(13), mm(10), mm(190), 14]} />
          <Chrome />
        </mesh>
        <mesh position={[0, mm(118), mm(16)]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
          <cylinderGeometry args={[mm(50), mm(42), mm(22), 28]} />
          <Chrome />
        </mesh>
      </group>
      <mesh geometry={hose}>
        <Chrome />
      </mesh>
    </group>
  );
};
