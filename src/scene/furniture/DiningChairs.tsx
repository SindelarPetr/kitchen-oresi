import { useMemo } from "react";
import type { Material } from "three";
import { TABLE } from "../../model/tables";
import { Rod } from "./Rod";
import { bentBand, disc } from "./roundShapes";

const { seat: SEAT, back: BACK, width: WIDTH } = TABLE.chair;

/*
 * Chairs for the round table. Origin: middle of the chair on the floor; the
 * sitter looks towards +z.
 */

const SIDES = [-1, 1];

/** Round padded seat with a soft back that wraps around the sitter. */
export const RoundedChair = ({ fabric, legs }: { fabric: Material; legs: Material }) => {
  const parts = useMemo(() => {
    const thickness = 52;
    const radius = WIDTH / 2 - thickness / 2 - 12;
    return {
      seat: disc(radius - 6, SEAT - 85, SEAT, { under: 26, over: 30 }),
      back: bentBand({
        radius,
        degrees: 205,
        bottom: SEAT - 80,
        top: BACK,
        thickness,
        round: 24,
        drop: 150,
        lean: 12,
      }),
    };
  }, []);
  return (
    <group>
      <mesh geometry={parts.seat} material={fabric} />
      <mesh geometry={parts.back} material={fabric} />
      {SIDES.flatMap((x) =>
        SIDES.map((z) => (
          <Rod
            key={`${x}${z}`}
            from={[x * 185, 0, z * 180]}
            to={[x * 130, SEAT - 78, z * 125]}
            r={9}
            r2={14}
            material={legs}
          />
        )),
      )}
    </group>
  );
};

/** Light wooden chair: round seat, thin pad and one bent rail as its back. */
export const WoodenChair = ({ wood, pad }: { wood: Material; pad: Material }) => {
  const parts = useMemo(
    () => ({
      frame: disc(212, SEAT - 50, SEAT - 24, { under: 10, over: 4 }),
      pad: disc(200, SEAT - 26, SEAT, { under: 4, over: 16 }),
      rail: bentBand({
        radius: 218,
        degrees: 150,
        bottom: BACK - 85,
        top: BACK,
        thickness: 22,
        round: 10,
        drop: 28,
        lean: 8,
      }),
    }),
    [],
  );
  return (
    <group>
      <mesh geometry={parts.frame} material={wood} />
      <mesh geometry={parts.pad} material={pad} />
      <mesh geometry={parts.rail} material={wood} />
      {SIDES.map((x) => (
        <group key={x}>
          <Rod from={[x * 185, 0, 180]} to={[x * 150, SEAT - 40, 140]} r={11} r2={16} material={wood} />
          {/* The back legs go on up to the rail */}
          <Rod from={[x * 180, 0, -205]} to={[x * 160, SEAT - 40, -150]} r={11} r2={15} material={wood} />
          <Rod from={[x * 160, SEAT - 50, -150]} to={[x * 156, BACK - 45, -158]} r={14} r2={10} material={wood} />
        </group>
      ))}
    </group>
  );
};
