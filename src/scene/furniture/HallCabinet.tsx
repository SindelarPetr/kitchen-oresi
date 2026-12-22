import {
  HALL_CABINET,
  HALL_CABINET_DOOR,
  hallCabinetDoorId,
  type HallCabinetColumn,
} from "../../model/furniture";
import { ROOM } from "../../model/room";
import { FRONT_GAP, PANEL, mm } from "../../model/units";
import { FRONT, INTERIOR } from "../kitchen/materials";
import { Board, HingedDoor } from "./cabinetParts";

const { width: W, depth: D, filler, plinth, topShelf, top, columns, drawer, tray } = HALL_CABINET;
const S = HALL_CABINET_DOOR;
/** Clear width between two uprights. */
const INNER = S - PANEL;
/** The boxes end just behind the doors. */
const BODY = D - PANEL - 2;
const LEFT = -W / 2 + filler;
const FLOOR = plinth + PANEL;
/** Drawers and trays are narrower, to pass the open door. */
const PULL_OUT = INNER - 50;

const Column = ({ column: { shelves, drawers = 0, trays = [] } }: { column: HallCabinetColumn }) => (
  <>
    {shelves.map((y) => (
      <Board key={y} x={0} y={y} z={10} size={[INNER, PANEL, BODY - 40]} material={INTERIOR} />
    ))}
    {Array.from({ length: drawers }, (_, i) => (
      <Board
        key={i}
        x={0}
        y={FLOOR + i * drawer + FRONT_GAP}
        z={20}
        size={[PULL_OUT, drawer - FRONT_GAP * 2, BODY - 60]}
        material={FRONT}
      />
    ))}
    {trays.map((y) => (
      <group key={y} position={[0, mm(y + PANEL + FRONT_GAP), 0]}>
        <Board x={0} y={0} z={20} size={[PULL_OUT, 12, BODY - 60]} material={FRONT} />
        <Board x={0} y={0} z={BODY - 40 - PANEL} size={[PULL_OUT, tray, PANEL]} material={FRONT} />
        {[-1, 1].map((side) => (
          <Board
            key={side}
            x={(side * (PULL_OUT - 12)) / 2}
            y={0}
            z={20}
            size={[12, tray, BODY - 60 - PANEL]}
            material={FRONT}
          />
        ))}
      </group>
    ))}
  </>
);

/** Fills the niche across from the bathroom. Origin: middle of its back. */
export const HallCabinet = () => (
  <group>
    <Board x={0} y={plinth} size={[W - filler * 2, top - plinth, 8]} material={INTERIOR} />
    {Array.from({ length: columns.length + 1 }, (_, i) => {
      // The outer uprights stand inside the first and the last column
      const inset = i === 0 ? PANEL / 2 : i === columns.length ? -PANEL / 2 : 0;
      // Two boxes with a pair of doors each; the board inside a pair ends at the top shelf
      const upTo = i % 2 === 0 ? top : topShelf;
      return <Board key={i} x={LEFT + i * S + inset} y={plinth} size={[PANEL, upTo - plinth, BODY]} />;
    })}
    {[plinth, topShelf - PANEL / 2, top - PANEL].map((y) => (
      <Board key={y} x={0} y={y} size={[W - filler * 2 - PANEL, PANEL, BODY - 2]} />
    ))}
    {/* Strips that close the cabinet to the floor, the side walls and the ceiling */}
    <Board x={0} y={0} z={D - 70} size={[W - filler * 2, plinth, PANEL]} material={FRONT} />
    {[-1, 1].map((side) => (
      <Board
        key={side}
        x={(side * (W - filler)) / 2}
        y={0}
        z={D - PANEL * 2}
        size={[filler - 1, top, PANEL]}
        material={FRONT}
      />
    ))}
    <Board x={0} y={top} z={D - PANEL * 2} size={[W - 2, ROOM.height - top - 2, PANEL]} material={FRONT} />
    {columns.map((column, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return (
        <group key={column.holds} position={[mm(LEFT + (i + 0.5) * S), 0, 0]}>
          <Column column={column} />
          <HingedDoor
            id={hallCabinetDoorId(i)}
            piece="hall-cabinet"
            x={(side * S) / 2}
            depth={D}
            width={S}
            side={side}
          />
        </group>
      );
    })}
  </group>
);
