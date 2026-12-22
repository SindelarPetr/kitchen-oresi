import type { ReactNode } from "react";
import { MONITOR, furnitureById, type FurnitureId } from "../../model/furniture";
import { mm } from "../../model/units";
import { useKitchen } from "../../state/useKitchen";
import { Bed } from "./Bed";
import { Chair } from "./Chair";
import { Desk } from "./Desk";
import { DiningTable } from "./DiningTable";
import { HallCabinet } from "./HallCabinet";
import { LoggiaChair, LoggiaEgg, LoggiaTable } from "./LoggiaFurniture";
import { Monitor } from "./Monitor";
import { Nightstands } from "./Nightstands";
import { Sofa } from "./Sofa";
import { Wardrobe } from "./Wardrobe";

/** Selects the piece when it is clicked. */
const Selectable = ({ id, children }: { id: FurnitureId; children: ReactNode }) => {
  const select = useKitchen((s) => s.select);
  return (
    <group
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        select(id);
      }}
    >
      {children}
    </group>
  );
};

const Placed = ({ id, children }: { id: FurnitureId; children: ReactNode }) => {
  const { at, rotationY } = furnitureById(id)!;
  return (
    <group position={[mm(at[0]), 0, mm(at[1])]} rotation={[0, rotationY, 0]}>
      <Selectable id={id}>{children}</Selectable>
    </group>
  );
};

/** Furniture of the living room, the bedroom, the hall and the loggia. */
export const Furniture = () => {
  const show = useKitchen((s) => s.show.furniture);
  if (!show) return null;
  return (
    <>
      <Placed id="desk">
        <Desk>
          <group position={[mm(MONITOR.aside), 0, mm(MONITOR.fromBack)]}>
            <Selectable id="monitor">
              <Monitor />
            </Selectable>
          </group>
        </Desk>
      </Placed>
      <Placed id="chair">
        <Chair />
      </Placed>
      <Placed id="sofa">
        <Sofa />
      </Placed>
      <Placed id="table">
        <DiningTable />
      </Placed>
      <Placed id="bed">
        <Bed />
      </Placed>
      <Placed id="nightstands">
        <Nightstands />
      </Placed>
      <Placed id="wardrobe">
        <Wardrobe />
      </Placed>
      <Placed id="hall-cabinet">
        <HallCabinet />
      </Placed>
      <Placed id="loggia-egg">
        <LoggiaEgg />
      </Placed>
      <Placed id="loggia-table">
        <LoggiaTable />
      </Placed>
      <Placed id="loggia-chair">
        <LoggiaChair />
      </Placed>
    </>
  );
};
