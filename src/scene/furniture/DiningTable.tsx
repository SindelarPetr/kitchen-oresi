import { useMemo, type ReactNode } from "react";
import { MathUtils, type Material } from "three";
import { TABLE, type TableStyleId } from "../../model/tables";
import { mm } from "../../model/units";
import { useKitchen } from "../../state/useKitchen";
import { useChromix } from "../kitchen/materials";
import {
  BLACK_PLASTIC,
  WHITE_LACQUER,
  getCharcoalFabric,
  getLinen,
  getSofaFabric,
  useDeskOak,
} from "./finishes";
import { RoundedChair, WoodenChair } from "./DiningChairs";
import { Rod } from "./Rod";
import { disc, ribbedDrum, turned } from "./roundShapes";
import { SelectedOutline } from "./SelectedOutline";

const { diameter, height: H, chairFrom, turn } = TABLE;
const R = diameter / 2;

const Top = ({ thickness, under, material }: { thickness: number; under: number; material: Material }) => {
  const geometry = useMemo(() => disc(R, H - thickness, H, { under }), [thickness, under]);
  return (
    <mesh geometry={geometry} material={material}>
      <SelectedOutline id="table" />
    </mesh>
  );
};

const Drum = ({ oak }: { oak: Material }) => {
  const parts = useMemo(
    () => ({ drum: ribbedDrum(185, 18, H - 27, 36), plinth: disc(168, 0, 20, { under: 1 }) }),
    [],
  );
  return (
    <>
      <Top thickness={28} under={8} material={oak} />
      <mesh geometry={parts.drum} material={oak} />
      <mesh geometry={parts.plinth} material={BLACK_PLASTIC} />
    </>
  );
};

const Tulip = () => {
  const foot = useMemo(
    () =>
      turned([
        [235, 0],
        [234, 7],
        [180, 20],
        [95, 48],
        [48, 130],
        [33, 300],
        [36, 480],
        [58, 630],
        [120, H - 24],
      ]),
    [],
  );
  return (
    <>
      {/* The edge is cut back underneath, so the top looks thin */}
      <Top thickness={26} under={22} material={WHITE_LACQUER} />
      <mesh geometry={foot} material={WHITE_LACQUER} />
    </>
  );
};

const Legs = ({ oak }: { oak: Material }) => (
  <>
    <Top thickness={27} under={18} material={oak} />
    {[45, 135, 225, 315].map((degrees) => {
      const a = MathUtils.degToRad(degrees - turn);
      const [x, z] = [Math.sin(a), Math.cos(a)];
      return (
        <Rod
          key={degrees}
          from={[x * 385, 0, z * 385]}
          to={[x * 300, H - 25, z * 300]}
          r={14}
          r2={24}
          material={oak}
        />
      );
    })}
  </>
);

const Stone = () => {
  const stone = useChromix();
  const parts = useMemo(
    () => ({
      foot: disc(225, 0, 14, { under: 1, over: 4 }),
      plate: disc(150, H - 26, H - 19, { under: 1, over: 1 }),
    }),
    [],
  );
  return (
    <>
      <Top thickness={20} under={3} material={stone} />
      <mesh geometry={parts.foot} material={BLACK_PLASTIC} />
      <mesh geometry={parts.plate} material={BLACK_PLASTIC} />
      <Rod from={[0, 10, 0]} to={[0, H - 22, 0]} r={34} material={BLACK_PLASTIC} />
    </>
  );
};

/** The table in the chosen design. Origin: its middle on the floor. */
export const DiningTable = () => {
  const style = useKitchen((s) => s.table);
  const oak = useDeskOak();
  const designs: Record<TableStyleId, { table: ReactNode; chair: ReactNode }> = {
    drum: {
      table: <Drum oak={oak} />,
      chair: <RoundedChair fabric={getSofaFabric()} legs={BLACK_PLASTIC} />,
    },
    tulip: { table: <Tulip />, chair: <WoodenChair wood={oak} pad={getLinen()} /> },
    legs: { table: <Legs oak={oak} />, chair: <WoodenChair wood={oak} pad={getCharcoalFabric()} /> },
    stone: {
      table: <Stone />,
      chair: <RoundedChair fabric={getCharcoalFabric()} legs={BLACK_PLASTIC} />,
    },
  };
  const { table, chair } = designs[style];
  return (
    <group key={style}>
      {table}
      <group rotation={[0, MathUtils.degToRad(-turn), 0]}>
        <group position={[0, 0, -mm(chairFrom)]}>{chair}</group>
        <group position={[0, 0, mm(chairFrom)]} rotation={[0, Math.PI, 0]}>
          {chair}
        </group>
      </group>
    </group>
  );
};
