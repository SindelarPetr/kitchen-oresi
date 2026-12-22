import { useMemo } from "react";
import type { BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BED } from "../../model/furniture";
import { mm } from "../../model/units";
import { BIRCH, LEATHER, getCushionFabric, getLinen } from "./finishes";
import { Rod } from "./Rod";
import { SelectedOutline } from "./SelectedOutline";
import { softBox } from "./softBox";

const { width: W, length: L, foot, rail, mattress, headboard } = BED;
const SIDES = [-1, 1];

/** Radius of a post; it gets thinner towards the floor. */
const POST = 30;
const POST_END = 21;
const POST_X = W / 2 - POST;
const HEAD_Z = headboard.depth / 2;
const FOOT_Z = L - POST;

const BAR = 20;
const BAR_Y = headboard.height - 45;
const LOW_BAR_Y = 480;
/** From the bed's middle. They stand only behind the cushions. */
const SPINDLES = [120, 207, 294, 381, 468, 555];

const BOARD = 25;
const BOARD_HEIGHT = rail.top - rail.bottom;
const BOARD_Y = rail.bottom + BOARD_HEIGHT / 2;

const CUSHION = { width: 550, height: 440, depth: 90, from: 75 };
const CUSHION_TOP = BAR_Y - 45;
const CUSHION_Z = headboard.depth - 5;
const STRAP = { width: 34, from: CUSHION.from + 45, to: CUSHION.from + CUSHION.width - 45 };

const MATTRESS_FROM = headboard.depth + 10;
const MATTRESS_BOTTOM = rail.top - 80;
const DUVET_FROM = 720;
const DUVET_TO = MATTRESS_FROM + mattress.length - 40;
const PILLOW = { width: 720, height: 140, depth: 480 };

const merge = (parts: BufferGeometry[]) => {
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
};

const linen = () =>
  merge([
    softBox({
      at: [-mattress.width / 2, MATTRESS_BOTTOM, MATTRESS_FROM],
      size: [mattress.width, mattress.top - MATTRESS_BOTTOM, mattress.length],
      radius: 40,
    }),
    // The duvet hangs a little over the sides
    softBox({
      at: [-mattress.width / 2 - 35, rail.top + 10, DUVET_FROM],
      size: [mattress.width + 70, mattress.top + 40 - rail.top - 10, DUVET_TO - DUVET_FROM],
      radius: 50,
      puff: { side: "top", height: 16 },
    }),
    ...SIDES.map((side) =>
      softBox({
        at: [(side * mattress.width) / 4 - PILLOW.width / 2, mattress.top - 20, CUSHION_Z + CUSHION.depth + 25],
        size: [PILLOW.width, PILLOW.height, PILLOW.depth],
        radius: 65,
        puff: { side: "top", height: 24 },
      }),
    ),
  ]);

const cushions = () =>
  merge(
    SIDES.map((side) =>
      softBox({
        at: [
          side < 0 ? -CUSHION.from - CUSHION.width : CUSHION.from,
          CUSHION_TOP - CUSHION.height,
          CUSHION_Z,
        ],
        size: [CUSHION.width, CUSHION.height, CUSHION.depth],
        radius: 38,
        puff: { side: "front", height: 22 },
      }),
    ),
  );

/** Goes around the top bar and down to the cushion. */
const Strap = ({ x }: { x: number }) => (
  <>
    <Rod
      from={[x - STRAP.width / 2, BAR_Y, HEAD_Z]}
      to={[x + STRAP.width / 2, BAR_Y, HEAD_Z]}
      r={BAR + 4}
      material={LEATHER}
    />
    <mesh position={[mm(x), mm(BAR_Y - 35), mm(HEAD_Z + BAR + 2)]} material={LEATHER}>
      <boxGeometry args={[mm(STRAP.width), mm(70), mm(4)]} />
    </mesh>
  </>
);

/** Origin: middle of the headboard's back; the foot points towards +z. */
export const Bed = () => {
  const parts = useMemo(() => ({ linen: linen(), cushions: cushions() }), []);
  return (
    <group>
      {SIDES.map((side) => {
        const x = side * POST_X;
        return (
          <group key={side}>
            <Rod from={[x, 0, HEAD_Z]} to={[x, headboard.height, HEAD_Z]} r={POST_END} r2={POST} material={BIRCH} />
            <Rod from={[x, 0, FOOT_Z]} to={[x, foot, FOOT_Z]} r={POST_END} r2={POST} material={BIRCH} />
            <mesh position={[mm(x), mm(BOARD_Y), mm(L / 2)]} material={BIRCH}>
              <boxGeometry args={[mm(BOARD), mm(BOARD_HEIGHT), mm(FOOT_Z - HEAD_Z)]} />
            </mesh>
            {SPINDLES.map((s) => (
              <Rod
                key={s}
                from={[side * s, LOW_BAR_Y, HEAD_Z]}
                to={[side * s, BAR_Y, HEAD_Z]}
                r={8}
                material={BIRCH}
              />
            ))}
            <Strap x={side * STRAP.from} />
            <Strap x={side * STRAP.to} />
          </group>
        );
      })}
      {[BAR_Y, LOW_BAR_Y].map((y) => (
        <Rod key={y} from={[-POST_X, y, HEAD_Z]} to={[POST_X, y, HEAD_Z]} r={BAR} material={BIRCH} />
      ))}
      {[HEAD_Z, FOOT_Z].map((z) => (
        <mesh key={z} position={[0, mm(BOARD_Y), mm(z)]} material={BIRCH}>
          <boxGeometry args={[mm(POST_X * 2), mm(BOARD_HEIGHT), mm(BOARD)]} />
        </mesh>
      ))}
      <mesh geometry={parts.linen} material={getLinen()} />
      <mesh geometry={parts.cushions} material={getCushionFabric()} />
      {/* A hair smaller, only to carry the outline */}
      <mesh position={[0, mm((rail.bottom + mattress.top) / 2), mm(L / 2)]}>
        <boxGeometry args={[mm(W) - 0.001, mm(mattress.top - rail.bottom) - 0.001, mm(L) - 0.001]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        <SelectedOutline id="bed" />
      </mesh>
    </group>
  );
};
