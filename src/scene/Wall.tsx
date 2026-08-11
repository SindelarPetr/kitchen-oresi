import { Suspense, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Shape,
  ShapeGeometry,
  type Group,
  type Material,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
} from "three";
import { WALL_PAINT } from "../catalog";
import { ROOM } from "../data/room";
import { mm } from "../units";
import { spanAroundHoles } from "../layout/countertopGeometry";
import { wallFrame, wallNormal } from "../layout/wallFrame";
import type { WallId } from "../layout/types";
import { useKitchen } from "../state/useKitchen";
import { Window } from "./Window";
import { Door } from "./Door";
import { Floor } from "./Floor";

/** Pier next to a door — keep visible even when the parent wall fades. */
const ALWAYS_VISIBLE_PIER_MM = 400;
/** Short return walls (e.g. fridge jog) never fade. */
const ALWAYS_VISIBLE_WALL_MM = 900;

type Seg = { x0: number; x1: number; y0: number; y1: number };

const buildSegments = (wall: WallId): Seg[] => {
  const frame = wallFrame(wall);
  const openings = ROOM.openings.filter((o) => o.wall === wall);

  const holes = openings.map((o) => ({
    start: o.x,
    end: o.x + o.width,
    bottom: o.kind === "window" ? o.sillHeight : 0,
    top: o.kind === "window" ? o.sillHeight + o.height : o.height,
  }));

  const xSpans = spanAroundHoles(
    0,
    frame.length,
    holes.map((h) => ({ start: h.start, end: h.end })),
  );

  const segments: Seg[] = [];

  for (const span of xSpans) {
    segments.push({ x0: span.start, x1: span.end, y0: 0, y1: ROOM.height });
  }

  for (const hole of holes) {
    if (hole.bottom > 0) {
      segments.push({
        x0: hole.start,
        x1: hole.end,
        y0: 0,
        y1: hole.bottom,
      });
    }
    if (hole.top < ROOM.height) {
      segments.push({
        x0: hole.start,
        x1: hole.end,
        y0: hole.top,
        y1: ROOM.height,
      });
    }
  }

  return segments;
};

const isDoorPier = (wall: WallId, seg: Seg) => {
  const width = seg.x1 - seg.x0;
  if (width > ALWAYS_VISIBLE_PIER_MM) return false;
  // Full-height stub next to a door opening
  if (seg.y0 > 0 || seg.y1 < ROOM.height) return false;
  return ROOM.openings.some(
    (o) =>
      o.kind === "door" &&
      o.wall === wall &&
      (Math.abs(o.x - seg.x1) < 2 || Math.abs(o.x + o.width - seg.x0) < 2),
  );
};

const WallMeshes = ({ wall, segments }: { wall: WallId; segments: Seg[] }) => {
  const frame = wallFrame(wall);
  const t = mm(ROOM.wallThickness);

  return (
    <group>
      {segments.map((seg, i) => {
        const mid = (seg.x0 + seg.x1) / 2;
        const yMid = (seg.y0 + seg.y1) / 2;
        const w = seg.x1 - seg.x0;
        const h = seg.y1 - seg.y0;
        const cx =
          frame.origin[0] +
          frame.along[0] * mid +
          frame.outward[0] * (-ROOM.wallThickness / 2);
        const cz =
          frame.origin[1] +
          frame.along[1] * mid +
          frame.outward[1] * (-ROOM.wallThickness / 2);
        return (
          <mesh
            key={i}
            position={[mm(cx), mm(yMid), mm(cz)]}
            rotation={[0, frame.rotationY, 0]}
          >
            <boxGeometry args={[mm(w), mm(h), t]} />
            <meshStandardMaterial
              color={WALL_PAINT.color}
              roughness={WALL_PAINT.roughness}
              transparent
              opacity={1}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const FadingWall = ({ wall }: { wall: WallId }) => {
  const group = useRef<Group>(null);
  const { camera } = useThree();
  const opacity = useRef(1);
  const normal = wallNormal(wall);
  const frame = wallFrame(wall);
  const neverFade = frame.length <= ALWAYS_VISIBLE_WALL_MM;

  const { fading, pinned } = useMemo(() => {
    const all = buildSegments(wall);
    if (neverFade) return { fading: [] as Seg[], pinned: all };
    const fadingSegs: Seg[] = [];
    const pinnedSegs: Seg[] = [];
    for (const seg of all) {
      if (isDoorPier(wall, seg)) pinnedSegs.push(seg);
      else fadingSegs.push(seg);
    }
    return { fading: fadingSegs, pinned: pinnedSegs };
  }, [wall, neverFade]);

  useFrame(() => {
    if (neverFade) return;
    const cam = camera.position;
    const roomCenter = {
      x: mm(ROOM.width / 2),
      z: mm(ROOM.depth / 2),
    };
    const toCam = {
      x: cam.x - roomCenter.x,
      z: cam.z - roomCenter.z,
    };
    const dot = toCam.x * normal[0] + toCam.z * normal[2];
    const target = dot < -0.15 ? 0 : 1;
    opacity.current += (target - opacity.current) * 0.12;
    // Snap fully off so a faint white veil never remains
    if (target === 0 && opacity.current < 0.04) opacity.current = 0;
    if (target === 1 && opacity.current > 0.96) opacity.current = 1;

    if (group.current) {
      const visible = opacity.current > 0;
      group.current.visible = visible;
      if (!visible) return;

      group.current.traverse((obj: Object3D) => {
        const mesh = obj as Mesh;
        if (mesh.isMesh && mesh.material) {
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          for (const m of mats as Material[]) {
            const mat = m as MeshStandardMaterial & {
              userData: { baseOpacity?: number };
            };
            if ("opacity" in mat) {
              if (mat.userData.baseOpacity == null) {
                mat.userData.baseOpacity = mat.opacity;
              }
              const base = mat.userData.baseOpacity;
              mat.transparent = opacity.current < 1 || base < 1;
              mat.opacity = base * opacity.current;
              mat.depthWrite = opacity.current > 0.5 && base > 0.5;
            }
          }
        }
      });
    }
  });

  const openings = ROOM.openings.filter((o) => o.wall === wall);

  return (
    <group>
      {pinned.length > 0 && <WallMeshes wall={wall} segments={pinned} />}
      <group ref={group}>
        {fading.length > 0 && <WallMeshes wall={wall} segments={fading} />}
        {/* Windows/doors fade with their wall when the camera is behind it */}
        {openings.map((o) =>
          o.kind === "window" ? (
            <Window
              key={o.id}
              opening={o}
              wallThickness={ROOM.wallThickness}
            />
          ) : (
            <Door key={o.id} opening={o} wallThickness={ROOM.wallThickness} />
          ),
        )}
      </group>
    </group>
  );
};

const FootprintCeiling = () => {
  const geometry = useMemo(() => {
    const shape = new Shape();
    const pts = ROOM.footprint;
    shape.moveTo(mm(pts[0][0]), mm(pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(mm(pts[i][0]), mm(pts[i][1]));
    }
    shape.closePath();
    return new ShapeGeometry(shape);
  }, []);

  return (
    <mesh
      rotation={[Math.PI / 2, 0, 0]}
      position={[0, mm(ROOM.height), 0]}
      geometry={geometry}
    >
      <meshStandardMaterial color="#fafafa" roughness={0.9} side={2} />
    </mesh>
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
      {showCeiling && <FootprintCeiling />}
      {walls.map((w) => (
        <FadingWall key={w} wall={w} />
      ))}
    </group>
  );
};
