import { ROOM } from "../../model/room";
import { useKitchen } from "../../state/useKitchen";
import { mm } from "../../model/units";
import { walkTo } from "./motion";

const { minX, maxX, minZ, maxZ } = ROOM.bounds;

/**
 * Invisible floor that takes the clicks no cabinet took: one click walks,
 * two run. Pixels moved while pressed mean the camera was being turned.
 */
export const WalkFloor = () => {
  const select = useKitchen((s) => s.select);
  const go = (x: number, z: number, running: boolean) => {
    if (useKitchen.getState().show.human) walkTo(x, z, running);
  };
  return (
    <mesh
      position={[mm((minX + maxX) / 2), 0, mm((minZ + maxZ) / 2)]}
      rotation={[-Math.PI / 2, 0, 0]}
      visible={false}
      onClick={(e) => {
        if (e.delta > 6) return;
        select(null);
        go(e.point.x, e.point.z, false);
      }}
      onDoubleClick={(e) => go(e.point.x, e.point.z, true)}
    >
      <planeGeometry args={[40, 40]} />
    </mesh>
  );
};
