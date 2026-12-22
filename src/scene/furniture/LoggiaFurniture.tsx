import { useMemo } from "react";
import { CatmullRomCurve3, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  LOGGIA_CHAIR,
  LOGGIA_EGG,
  LOGGIA_TABLE,
} from "../../model/furniture";
import { mm } from "../../model/units";
import {
  GRAPHITE,
  WHITE_LACQUER,
  WICKER,
  getAnthraciteFabric,
  getSandFabric,
} from "./finishes";
import { Rod } from "./Rod";
import { disc, turned } from "./roundShapes";
import { SelectedOutline } from "./SelectedOutline";
import { softBox } from "./softBox";

type Size = [number, number, number];

const SIDES = [-1, 1];

const merge = (parts: BufferGeometry[]) => {
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
};

/** Metal bar; `at` is its lowest corner, mm. */
const Bar = ({ at, size }: { at: Size; size: Size }) => (
  <mesh
    position={[mm(at[0] + size[0] / 2), mm(at[1] + size[1] / 2), mm(at[2] + size[2] / 2)]}
    material={GRAPHITE}
  >
    <boxGeometry args={[mm(size[0]), mm(size[1]), mm(size[2])]} />
  </mesh>
);

const { width: W, height: STAND, base: BASE, basket, seat: SEAT } = LOGGIA_EGG;
/** How far round the basket closes, from the middle of its back. */
const OPENING = (108 * Math.PI) / 180;
const [A, B] = [W / 2, basket.height / 2];
const C = basket.depth / (1 - Math.cos(OPENING));
const MIDDLE_Y = basket.bottom + B;
/** Plane of the basket's widest ring, from the back of the stand. */
const MIDDLE_Z = basket.back + C;
const HOOK_Z = MIDDLE_Z - 95;
const PIPE = 22;

const soften = (v: number) => Math.sign(v) * Math.abs(v) ** 0.7;

/** Point on the basket: `out` from the middle of its back, `turn` around it. */
const onBasket = (out: number, turn: number): Vector3 =>
  new Vector3(
    mm(A * Math.sin(out) * soften(Math.cos(turn))),
    mm(MIDDLE_Y + B * Math.sin(out) * soften(Math.sin(turn))),
    mm(MIDDLE_Z - C * Math.cos(out)),
  );

const pipe = (points: Vector3[], radius: number, segments: number, closed = false) =>
  new TubeGeometry(new CatmullRomCurve3(points, closed), segments, mm(radius), closed ? 6 : 5, closed);

const steps = (count: number) => Array.from({ length: count }, (_, i) => i / count);

const wicker = () => {
  const ring = (out: number, radius: number) =>
    pipe(steps(64).map((t) => onBasket(out, t * Math.PI * 2)), radius, 128, true);
  return merge([
    ...steps(16).slice(1).map((t) => ring(t * OPENING, 4)),
    ...steps(64).map((t) =>
      pipe([...steps(18), 1].map((s) => onBasket(0.04 + s * (OPENING - 0.04), t * Math.PI * 2)), 4, 28),
    ),
    ring(OPENING, 15),
  ]);
};

/** A ring on the floor and one pipe that bends over the basket. */
const stand = () => {
  const at = (y: number, z: number) => new Vector3(0, mm(y), mm(z));
  const top = STAND - PIPE;
  return merge([
    new TorusGeometry(mm(BASE / 2 - PIPE), mm(PIPE), 12, 72)
      .rotateX(Math.PI / 2)
      .translate(0, mm(PIPE), mm(BASE / 2)),
    pipe([at(PIPE, PIPE), at(PIPE, BASE - PIPE)], PIPE - 4, 4),
    pipe(
      [
        at(PIPE, PIPE + 4),
        at(700, PIPE + 4),
        at(1450, 40),
        at(1780, 130),
        at(top - 25, 330),
        at(top, HOOK_Z - 60),
        at(top - 15, HOOK_Z + 20),
      ],
      PIPE + 3,
      64,
    ),
  ]);
};

const eggCushions = () =>
  merge([
    softBox({
      at: [-450, SEAT - 110, MIDDLE_Z - 330],
      size: [900, 100, 500],
      radius: 48,
      puff: { side: "top", height: 12, across: [0.5] },
    }),
    // One for each back, turned towards each other like the basket
    ...SIDES.map((side) =>
      softBox({
        at: [-220, SEAT - 15, 0],
        size: [440, 500, 150],
        radius: 65,
        lean: 50,
        puff: { side: "front", height: 30 },
      })
        .rotateY(-side * 0.32)
        .translate(mm(side * 225), 0, mm(MIDDLE_Z - 425)),
    ),
  ]);

const eggPillow = () =>
  softBox({
    at: [-190, SEAT - 5, 0],
    size: [380, 300, 100],
    radius: 48,
    lean: 60,
    puff: { side: "front", height: 24 },
  })
    .rotateY(0.45)
    .translate(mm(-265), 0, mm(MIDDLE_Z - 205));

/** Origin: middle of the stand's back on the floor; the sitters look towards +z. */
export const LoggiaEgg = () => {
  const parts = useMemo(
    () => ({ wicker: wicker(), stand: stand(), cushions: eggCushions(), pillow: eggPillow() }),
    [],
  );
  const top = MIDDLE_Y + B - 8;
  return (
    <group>
      <mesh geometry={parts.stand} material={GRAPHITE} />
      <mesh geometry={parts.wicker} material={WICKER} />
      <Rod from={[0, top, HOOK_Z]} to={[0, STAND - PIPE * 2, HOOK_Z]} r={7} material={GRAPHITE} />
      {/* The spring */}
      <Rod from={[0, top + 170, HOOK_Z]} to={[0, top + 320, HOOK_Z]} r={20} material={GRAPHITE} />
      <mesh geometry={parts.cushions} material={getSandFabric()}>
        <SelectedOutline id="loggia-egg" />
      </mesh>
      <mesh geometry={parts.pillow} material={getAnthraciteFabric()} />
    </group>
  );
};

const { diameter, height: TH, top: TOP } = LOGGIA_TABLE;

/** A cup for each side of the table and a plate between them. */
const breakfast = () => {
  const cup = (z: number) =>
    [
      disc(62, TH, TH + 8),
      turned([
        [22, TH + 8],
        [30, TH + 22],
        [38, TH + 45],
        [41, TH + 68],
        [37, TH + 66],
        [30, TH + 30],
        [0, TH + 24],
      ]),
    ].map((g) => g.translate(0, 0, mm(z)));
  return merge([...cup(-195), ...cup(195), disc(105, TH, TH + 14, { under: 5, over: 4 })]);
};

/** Origin: its middle on the floor. */
export const LoggiaTable = () => {
  const parts = useMemo(
    () => ({
      top: disc(diameter / 2, TH - TOP, TH, { under: 8 }),
      foot: disc(215, 0, 16, { under: 1, over: 4 }),
      dishes: breakfast(),
    }),
    [],
  );
  return (
    <group>
      <mesh geometry={parts.top} material={GRAPHITE}>
        <SelectedOutline id="loggia-table" />
      </mesh>
      <mesh geometry={parts.foot} material={GRAPHITE} />
      <Rod from={[0, 10, 0]} to={[0, TH - TOP + 2, 0]} r={28} material={GRAPHITE} />
      <mesh geometry={parts.dishes} material={WHITE_LACQUER} />
    </group>
  );
};

const { width: CW, depth: CD, seat: CHAIR_SEAT, back: CHAIR_BACK, arm: ARM } = LOGGIA_CHAIR;
const CHAIR_TUBE = 28;
/** Top of the frame under the cushions. */
const FRAME_TOP = 270;
const CUSHION_WIDTH = CW - CHAIR_TUBE * 2 - 8;

const chairCushions = () =>
  merge([
    softBox({
      at: [-CUSHION_WIDTH / 2, FRAME_TOP, -CD / 2 + 40],
      size: [CUSHION_WIDTH, CHAIR_SEAT - FRAME_TOP - 8, CD - 50],
      radius: 40,
      puff: { side: "top", height: 10 },
    }),
    softBox({
      at: [-CUSHION_WIDTH / 2, CHAIR_SEAT - 12, -CD / 2 + 30],
      size: [CUSHION_WIDTH, CHAIR_BACK - CHAIR_SEAT + 12, 160],
      radius: 50,
      lean: 55,
      puff: { side: "front", height: 24 },
    }),
  ]);

/** Origin: its middle; the sitter looks towards +z. */
export const LoggiaChair = () => {
  const cushions = useMemo(chairCushions, []);
  const T = CHAIR_TUBE;
  return (
    <group>
      {SIDES.map((side) => {
        const x = side < 0 ? -CW / 2 : CW / 2 - T;
        return (
          <group key={side}>
            <Bar at={[x, 0, -CD / 2]} size={[T, CHAIR_BACK - 50, T]} />
            <Bar at={[x, 0, CD / 2 - T]} size={[T, ARM, T]} />
            <Bar at={[x, ARM - T, -CD / 2 + T]} size={[T, T, CD - T * 2]} />
            <Bar at={[x, FRAME_TOP - T, -CD / 2 + T]} size={[T, T, CD - T * 2]} />
          </group>
        );
      })}
      {[-CD / 2, CD / 2 - T].map((z) => (
        <Bar key={z} at={[-CW / 2 + T, FRAME_TOP - T, z]} size={[CW - T * 2, T, T]} />
      ))}
      {[CHAIR_BACK - 50 - T, 500].map((y) => (
        <Bar key={y} at={[-CW / 2 + T, y, -CD / 2]} size={[CW - T * 2, T, 22]} />
      ))}
      <mesh geometry={cushions} material={getSandFabric()}>
        <SelectedOutline id="loggia-chair" />
      </mesh>
    </group>
  );
};
