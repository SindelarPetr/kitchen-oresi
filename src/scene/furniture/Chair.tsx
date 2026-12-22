import { useMemo } from "react";
import { CatmullRomCurve3, Vector3 } from "three";
import { CHAIR } from "../../model/furniture";
import { mm } from "../../model/units";
import { loft, roundedRect, type Level } from "../fixtures/loft";
import { CHROME } from "../kitchen/materials";
import { BLACK_PLASTIC, CHAIR_FABRIC, GRAPHITE } from "./finishes";
import { Rod } from "./Rod";
import { SelectedOutline } from "./SelectedOutline";
import { softBox } from "./softBox";

/** [height, front surface, width] of the back, mm; z counts from the column. */
type Row = [y: number, z: number, width: number];

const BACK: Row[] = [
  [425, -112, 390],
  [510, -98, 396],
  [600, -94, 372],
  [690, -106, 344],
  [790, -132, 332],
  [890, -162, 340],
  [990, -184, 366],
  [1060, -196, 392],
  [1100, -214, 396],
];

const SPINE: Row[] = [
  [350, -150, 250],
  [420, -205, 210],
  [500, -248, 130],
  [600, -262, 78],
  [720, -276, 62],
  [850, -304, 66],
  [950, -302, 110],
  [1010, -276, 190],
  [1055, -244, 250],
];

/** Smooth rows between the given ones. */
const rows = (points: Row[], count: number): Row[] =>
  new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    .getPoints(count)
    .map((p): Row => [p.x, p.y, p.z]);

const ACROSS = 14;

/** Slice of a curved sheet; its sides come forward by `wrap`. */
const slice = ([y, z, width]: Row, thickness: number, wrap: number): Level => {
  const side = (front: boolean) =>
    Array.from({ length: ACROSS + 1 }, (_, i): [number, number] => {
      const t = front ? 1 - (2 * i) / ACROSS : -1 + (2 * i) / ACROSS;
      // Points gather at the edges, where the sheet is rounded off
      const u = Math.sin((t * Math.PI) / 2);
      const half = (thickness / 2) * Math.sqrt(Math.max(0, 1 - u ** 6)) + 1;
      return [(u * width) / 2, z - thickness / 2 + wrap * u * u + (front ? half : -half)];
    });
  return { y, outline: [...side(true), ...side(false)] };
};

const sheet = (points: Row[], thickness: number, wrap: number) => {
  const slices = rows(points, 36);
  const last = slices.length - 1;
  return loft(
    slices.map((row, i) => {
      // Thin at both ends, so the edges look turned over
      const end = Math.min(i, last - i);
      return slice(row, thickness * Math.min(1, 0.45 + end * 0.2), wrap);
    }),
  );
};

const backAt = (y: number): Row => {
  const i = Math.max(1, BACK.findIndex(([by]) => by >= y));
  const [a, b] = [BACK[i - 1], BACK[i]];
  const t = (y - a[0]) / (b[0] - a[0]);
  return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};

/** Bands of the flexible support behind the back. */
const BANDS = [490, 560, 630, 700, 770, 840, 910, 980].map(backAt);

const WHEEL = 30;
const REACH = CHAIR.base / 2 - WHEEL;

const Base = () => (
  <group>
    {Array.from({ length: 5 }, (_, i) => (
      <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
        <Rod from={[0, 142, 20]} to={[0, 92, REACH]} r={34} r2={17} flat={0.75} material={GRAPHITE} />
        <Rod from={[0, 88, REACH]} to={[0, 48, REACH]} r={9} material={BLACK_PLASTIC} />
        {[-17, 17].map((x) => (
          <Rod
            key={x}
            from={[x - 11, WHEEL, REACH - 8]}
            to={[x + 11, WHEEL, REACH - 8]}
            r={WHEEL}
            material={BLACK_PLASTIC}
          />
        ))}
      </group>
    ))}
    <Rod from={[0, 105, 0]} to={[0, 200, 0]} r={44} r2={30} material={GRAPHITE} />
    <Rod from={[0, 200, 0]} to={[0, 330, 0]} r={14} material={CHROME} />
  </group>
);

const Arm = ({ side }: { side: 1 | -1 }) => {
  const pad = useMemo(
    () => softBox({ at: [-48, 664, -110], size: [96, 30, 280], radius: 14 }),
    [],
  );
  const x = side * 318;
  return (
    <group>
      <Rod from={[side * 130, 375, -60]} to={[x, 392, -95]} r={24} r2={22} material={GRAPHITE} />
      <Rod from={[x, 370, -100]} to={[x, 560, -64]} r={27} r2={24} material={GRAPHITE} />
      <Rod from={[x, 540, -68]} to={[x, 672, -30]} r={18} r2={24} material={GRAPHITE} />
      <group position={[mm(x), 0, 0]}>
        <mesh geometry={pad} material={BLACK_PLASTIC} />
      </group>
    </group>
  );
};

/** Origin: middle of the base; the sitter looks towards +z. */
export const Chair = () => {
  const parts = useMemo(
    () => ({
      back: sheet(BACK, 30, 26),
      spine: sheet(SPINE, 26, 4),
      seat: softBox({
        at: [-269, CHAIR.seat - 72, -140],
        size: [538, 66, 430],
        radius: 32,
        puff: { side: "top", height: 6, along: [0.34, 0.68] },
      }),
      tray: loft([
        { y: CHAIR.seat - 108, outline: roundedRect(330, -110, 200, 50) },
        { y: CHAIR.seat - 66, outline: roundedRect(470, -130, 262, 60) },
      ]),
      tilt: loft([
        { y: 318, outline: roundedRect(120, -90, 90, 24) },
        { y: 335, outline: roundedRect(190, -160, 130, 30) },
        { y: 372, outline: roundedRect(200, -175, 150, 30) },
      ]),
    }),
    [],
  );
  return (
    <group>
      <Base />
      <mesh geometry={parts.tilt} material={GRAPHITE} />
      <mesh geometry={parts.tray} material={GRAPHITE} />
      <mesh geometry={parts.seat} material={CHAIR_FABRIC}>
        <SelectedOutline id="chair" />
      </mesh>
      <mesh geometry={parts.back} material={CHAIR_FABRIC}>
        <SelectedOutline id="chair" />
      </mesh>
      <mesh geometry={parts.spine} material={GRAPHITE} />
      {BANDS.map(([y, z, width]) => (
        <group key={y} position={[0, mm(y), mm(z - 42)]}>
          <mesh material={GRAPHITE}>
            <boxGeometry args={[mm(width * 0.8), mm(9), mm(12)]} />
          </mesh>
          {[-0.3, -0.12, 0.12, 0.3].map((u) => (
            <mesh key={u} position={[mm(width * u), 0, mm(4)]} material={GRAPHITE}>
              <boxGeometry args={[mm(26), mm(38), mm(12)]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Joins the spine to the back at the top */}
      <Rod from={[-90, 1035, -222]} to={[90, 1035, -222]} r={16} material={GRAPHITE} />
      <Arm side={1} />
      <Arm side={-1} />
    </group>
  );
};
