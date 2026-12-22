import { useMemo } from "react";
import type { BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SOFA } from "../../model/furniture";
import { mm } from "../../model/units";
import { BLACK_PLASTIC, getSofaFabric } from "./finishes";
import { SelectedOutline } from "./SelectedOutline";
import { softBox } from "./softBox";

const { length: L, depth: D, returnLength: R, returnDepth: RD, seat, back, arm, armHeight } = SOFA;

const LEG = 60;
/** Joint between the boxed base and the seat. */
const SEAT_BOTTOM = 265;
const BACK_DEPTH = 235;
/** The armrest part ends here and the corner part begins. */
const JOINT = L - RD;
/** Joint between the corner part's two seats, from its back. */
const RETURN_SPLIT = 915;
/** The backrest of the corner part stops short of its open end. */
const RETURN_BACK_END = R - 280;

const base = (x: number, z: number, w: number, d: number) =>
  softBox({ at: [x, LEG, z], size: [w, SEAT_BOTTOM - LEG + 8, d], radius: 18 });

const seatPad = (x: number, z: number, w: number, d: number) =>
  softBox({
    at: [x, SEAT_BOTTOM, z],
    size: [w, seat - SEAT_BOTTOM - 10, d],
    radius: 42,
    puff: { side: "top", height: 12 },
  });

/** Back cushion with one button where its seams cross, facing +z. */
const backPad = (x: number, w: number) =>
  softBox({
    at: [x, seat - 25, 20],
    size: [w, back - seat + 25, BACK_DEPTH],
    radius: 48,
    lean: 80,
    puff: { side: "front", height: 26, tufts: [[0.5, 0.5]], across: [0.5], along: [0.5] },
  });

/** Turns a cushion made along x to stand along the return, facing −x. */
const alongReturn = (geometry: BufferGeometry) =>
  geometry.rotateY(-Math.PI / 2).translate(mm(L), 0, 0);

const upholstery = () => {
  const armBack = (JOINT - arm) / 2;
  const seatSplit = (arm + JOINT) / 2;
  const parts = [
    // Boxed base
    base(12, 20, JOINT - 16, D - 45),
    base(JOINT + 4, 20, RD - 16, R - 40),
    // Frame behind the cushions; the armrest reaches the back beside it
    softBox({ at: [arm + 8, LEG, 0], size: [JOINT - arm - 8, back - LEG - 40, 60], radius: 22 }),
    softBox({ at: [JOINT, LEG, 0], size: [RD, back - LEG - 40, 60], radius: 22 }),
    softBox({ at: [L - 60, LEG, 0], size: [60, back - LEG - 40, RETURN_BACK_END], radius: 22 }),
    // Seats
    seatPad(arm - 4, 60, seatSplit - arm + 4, D - 60),
    seatPad(seatSplit, 60, JOINT - seatSplit, D - 60),
    seatPad(JOINT, 60, RD, RETURN_SPLIT - 60),
    seatPad(JOINT, RETURN_SPLIT, RD, R - RETURN_SPLIT),
    // Armrest: a padded top on a block, and the seat's corner in front of it
    softBox({ at: [8, LEG, 10], size: [arm - 16, armHeight - LEG - 70, D - 220], radius: 24 }),
    softBox({
      at: [-4, armHeight - 125, 0],
      size: [arm + 14, 115, D - 185],
      radius: 44,
      puff: { side: "top", height: 10 },
    }),
    softBox({
      at: [0, LEG + 4, D - 225],
      size: [arm + 6, seat - LEG - 10, 225],
      radius: 42,
      puff: { side: "top", height: 6 },
    }),
    // Back cushions: two beside the armrest; the corner part has one on its
    // end and two along its back, which fill the corner
    backPad(arm, armBack),
    backPad(arm + armBack, armBack),
    backPad(JOINT, RD - 25),
    alongReturn(backPad(25, RETURN_SPLIT - 25)),
    alongReturn(backPad(RETURN_SPLIT, RETURN_BACK_END - RETURN_SPLIT)),
  ];
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
};

const FEET: Array<[number, number]> = [
  [70, 80],
  [70, D - 90],
  [JOINT - 70, D - 90],
  [L - 80, 80],
  [L - 80, R - 80],
  [JOINT + 80, R - 80],
];

/** Origin: the back corner at the armrest; the long side looks towards +z. */
export const Sofa = () => {
  const geometry = useMemo(upholstery, []);
  return (
    <group>
      <mesh geometry={geometry} material={getSofaFabric()}>
        <SelectedOutline id="sofa" />
      </mesh>
      {FEET.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[mm(x), mm(LEG / 2 + 2), mm(z)]} material={BLACK_PLASTIC}>
          <boxGeometry args={[mm(70), mm(LEG + 4), mm(12)]} />
        </mesh>
      ))}
    </group>
  );
};
