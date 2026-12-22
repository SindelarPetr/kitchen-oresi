import { Suspense, useMemo } from "react";
import { Shape, ShapeGeometry } from "three";
import { ROOM } from "../../model/room";
import { mm } from "../../model/units";
import { useWallTop } from "./useWallTop";
import { wallFrame, wallThicknessOf } from "../../model/walls";
import type { WallId } from "../../model/types";
import { useKitchen } from "../../state/useKitchen";
import { Window } from "./Window";
import { Door } from "./Door";
import { Floor } from "./Floor";
import { Loggia } from "./Loggia";
import { WALL_PAINT } from "./paint";
import { buildSegments, type WallSegment } from "./wallSegments";
import { CeilingOutlets, WallFixtures } from "../fixtures/Fixtures";

/** Slightly darker top edge, so the walls read as cut open. */
const WALL_CAP = "#b5ada1";
/** Lifts the cap clear of the wall's own top face (m). */
const CAP_LIFT = 0.002;

const WallMeshes = ({
  wall,
  segments,
  top,
}: {
  wall: WallId;
  segments: WallSegment[];
  /** Everything above this height (mm) is cut away. */
  top: number;
}) => {
  const frame = wallFrame(wall);
  const thickness = wallThicknessOf(wall);
  const t = mm(thickness);

  return (
    <group>
      {segments.map((seg, i) => {
        if (seg.y0 >= top) return null;
        const y1 = Math.min(seg.y1, top);
        const mid = (seg.x0 + seg.x1) / 2;
        const yMid = (seg.y0 + y1) / 2;
        const w = seg.x1 - seg.x0;
        const h = y1 - seg.y0;
        const cx =
          frame.origin[0] +
          frame.along[0] * mid +
          frame.outward[0] * (-thickness / 2);
        const cz =
          frame.origin[1] +
          frame.along[1] * mid +
          frame.outward[1] * (-thickness / 2);
        return (
          <group
            key={i}
            position={[mm(cx), mm(yMid), mm(cz)]}
            rotation={[0, frame.rotationY, 0]}
          >
            <mesh>
              <boxGeometry args={[mm(w), mm(h), t]} />
              <meshStandardMaterial
                color={WALL_PAINT.color}
                roughness={WALL_PAINT.roughness}
              />
            </mesh>
            {y1 === top && (
              <mesh
                position={[0, mm(h / 2) + CAP_LIFT, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[mm(w), t]} />
                <meshStandardMaterial
                  color={WALL_CAP}
                  roughness={1}
                  envMapIntensity={0.4}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

/** One wall with its openings and fittings, drawn up to the chosen height. */
const Wall = ({ wall }: { wall: WallId }) => {
  const top = useWallTop(wall);
  const segments = useMemo(() => buildSegments(wall), [wall]);
  const thickness = wallThicknessOf(wall);
  return (
    <group>
      <WallMeshes wall={wall} segments={segments} top={top} />
      {ROOM.openings
        .filter((o) => o.wall === wall)
        .map((o) =>
          o.kind === "window" ? (
            <Window key={o.id} opening={o} wallTop={top} wallThickness={thickness} />
          ) : (
            <Door key={o.id} opening={o} wallTop={top} wallThickness={thickness} />
          ),
        )}
      <WallFixtures wall={wall} wallTop={top} />
    </group>
  );
};

const FootprintCeiling = () => {
  const geometries = useMemo(
    () =>
      ROOM.rooms.map((room) => {
        const shape = new Shape();
        const pts = room.footprint;
        shape.moveTo(mm(pts[0][0]), mm(pts[0][1]));
        for (let i = 1; i < pts.length; i++) {
          shape.lineTo(mm(pts[i][0]), mm(pts[i][1]));
        }
        shape.closePath();
        return new ShapeGeometry(shape);
      }),
    [],
  );

  return (
    <group>
      {geometries.map((geometry, i) => (
        <mesh
          key={ROOM.rooms[i].id}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, mm(ROOM.rooms[i].ceiling ?? ROOM.height), 0]}
          geometry={geometry}
        >
          {/* Lit only from below, so it needs a glow to read as white */}
          <meshStandardMaterial
            color="#f6f3ee"
            emissive="#f6f3ee"
            emissiveIntensity={0.2}
            roughness={0.9}
            side={2}
          />
        </mesh>
      ))}
    </group>
  );
};

export const Room = () => {
  const showCeiling = useKitchen((s) => s.show.ceiling);
  const walls = ROOM.walls.map((w) => w.id);

  return (
    <group>
      <Suspense fallback={null}>
        <Floor />
      </Suspense>
      {showCeiling && (
        <>
          <FootprintCeiling />
          <CeilingOutlets />
        </>
      )}
      <Loggia covered={showCeiling} />
      {walls.map((w) => (
        <Wall key={w} wall={w} />
      ))}
    </group>
  );
};
