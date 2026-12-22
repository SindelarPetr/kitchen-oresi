import type { FrontPart, Unit } from "../../model/kitchen";
import { useKitchen } from "../../state/useKitchen";
import { PANEL, mm } from "../../model/units";
import { DoorFront, DrawerFront, DropFront, MicrowaveFront, OvenFront } from "./fronts";
import { frontId, onRun, runRotation } from "../../model/kitchenGeometry";
import { CARCASS, FRONT, INTERIOR } from "./materials";

const T = mm(PANEL);

const Box = ({
  size,
  at,
  material = CARCASS,
}: {
  size: [number, number, number];
  at: [number, number, number];
  material?: typeof CARCASS;
}) => (
  <mesh position={at} material={material}>
    <boxGeometry args={size} />
  </mesh>
);

/** Open-fronted box with shelves behind the doors. Origin: middle of its bottom. */
const Carcass = ({ unit }: { unit: Unit }) => {
  const w = mm(unit.width);
  const h = mm(unit.height);
  const d = mm(unit.depth);
  const inner = w - T * 2;
  const doors = unit.fronts.some((f) => f.kind === "door");
  const shelves = doors ? Math.round(h / 0.3) - 1 : 0;
  return (
    <group>
      <Box size={[T, h, d]} at={[-(w - T) / 2, h / 2, 0]} />
      <Box size={[T, h, d]} at={[(w - T) / 2, h / 2, 0]} />
      <Box size={[inner, T, d]} at={[0, T / 2, 0]} />
      {/* The sink bowl hangs through the top of its cabinet */}
      {unit.fitted !== "sink" && <Box size={[inner, T, d]} at={[0, h - T / 2, 0]} />}
      <Box size={[inner, h - T * 2, mm(8)]} at={[0, h / 2, -d / 2 + mm(6)]} material={INTERIOR} />
      {Array.from({ length: shelves }, (_, i) => (
        <Box
          key={i}
          size={[inner, T, d - mm(40)]}
          at={[0, ((i + 1) * h) / (shelves + 1), -mm(10)]}
          material={INTERIOR}
        />
      ))}
    </group>
  );
};

/** Narrow open shelves, flush with the fronts beside them. */
const OpenShelves = ({ unit, shelves }: { unit: Unit; shelves: number[] }) => {
  const w = mm(unit.width);
  const h = mm(unit.height);
  const d = mm(unit.depth);
  const inner = w - T * 2;
  return (
    <group>
      {[-1, 1].map((s) => (
        <Box key={s} size={[T, h, d]} at={[(s * (w - T)) / 2, h / 2, 0]} material={FRONT} />
      ))}
      <Box size={[inner, h, mm(8)]} at={[0, h / 2, -d / 2 + mm(6)]} material={FRONT} />
      {[T / 2, ...shelves.map((y) => mm(y - unit.bottom)), h - T / 2].map((y) => (
        <Box key={y} size={[inner, T, d - mm(4)]} at={[0, y, -mm(2)]} material={FRONT} />
      ))}
    </group>
  );
};

const FrontRow = ({
  unit,
  part,
  row,
  width,
  selected,
}: {
  unit: Unit;
  part: FrontPart;
  row: number;
  /** Metres. */
  width: number;
  selected: boolean;
}) => {
  const size = { width, height: mm(part.height), selected };
  const id = frontId(unit, row);
  const depth = mm(unit.depth);
  switch (part.kind) {
    case "door":
      return part.pair ? (
        <>
          {(["L", "R"] as const).map((leaf) => (
            <group key={leaf} position={[((leaf === "L" ? -1 : 1) * width) / 4, 0, 0]}>
              <DoorFront
                {...size}
                id={frontId(unit, row, leaf)}
                width={width / 2}
                hinge={leaf === "L" ? "left" : "right"}
                pull={part.pull}
                opens={part.opens}
              />
            </group>
          ))}
        </>
      ) : (
        <DoorFront {...size} id={id} hinge={part.hinge} pull={part.pull} opens={part.opens} />
      );
    case "drawer":
      return <DrawerFront {...size} id={id} depth={depth} box={part.box && mm(part.box)} />;
    case "drop":
      return <DropFront {...size} id={id} depth={depth} />;
    case "oven":
      return <OvenFront {...size} id={id} depth={depth} />;
    case "microwave":
      return <MicrowaveFront {...size} id={id} />;
  }
};

export const UnitMesh = ({ unit }: { unit: Unit }) => {
  const select = useKitchen((s) => s.select);
  const selected = useKitchen((s) => s.selectedId === unit.id);
  const [x, z] = onRun(unit.run, unit.at + unit.width / 2, unit.depth / 2);
  const h = mm(unit.height);
  const d = mm(unit.depth);
  const front = unit.front ?? { from: 0, width: unit.width };
  const frontW = mm(front.width);
  const frontX = mm(front.from + (front.width - unit.width) / 2);

  let y = 0;
  const rows = unit.fronts.map((part, i) => {
    const at = y;
    y += mm(part.height);
    return (
      <group key={i} position={[frontX, at, d / 2]}>
        <FrontRow unit={unit} part={part} row={i} width={frontW} selected={selected} />
      </group>
    );
  });

  return (
    <group
      position={[mm(x), mm(unit.bottom), mm(z)]}
      rotation={[0, runRotation(unit.run), 0]}
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        select(unit.id);
      }}
    >
      {unit.board && <Box size={[mm(unit.width), h, d]} at={[0, h / 2, 0]} material={FRONT} />}
      {unit.shelves && <OpenShelves unit={unit} shelves={unit.shelves} />}
      {!unit.board && !unit.shelves && <Carcass unit={unit} />}
      {rows}
    </group>
  );
};
