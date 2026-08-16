import { Suspense, useMemo, useRef, type ReactNode } from "react";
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
import { wallFrame, wallNormal, wallThicknessOf } from "../layout/wallFrame";
import type { WallId } from "../layout/types";
import { useKitchen } from "../state/useKitchen";
import { Window } from "./Window";
import { Door } from "./Door";
import { Floor } from "./Floor";
import { Loggia } from "./Loggia";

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
      !o.glazed &&
      o.wall === wall &&
      (Math.abs(o.x - seg.x1) < 2 || Math.abs(o.x + o.width - seg.x0) < 2),
  );
};

/** SE loggia corner — fade with east or south, not only its own wall. */
const SE_CORNER_MM = 250;

const splitSeCorner = (
  wall: WallId,
  segs: Seg[],
): { wallSegs: Seg[]; cornerSegs: Seg[] } => {
  const wallSegs: Seg[] = [];
  const cornerSegs: Seg[] = [];
  const eastLen = wallFrame("east").length;
  for (const seg of segs) {
    const fullH = seg.y0 <= 0 && seg.y1 >= ROOM.height;
    if (wall === "east" && fullH && seg.x1 >= eastLen - 2) {
      cornerSegs.push(seg);
      continue;
    }
    if (wall === "south" && fullH && seg.x0 <= 2) {
      const cut = Math.min(seg.x1, SE_CORNER_MM);
      if (cut > seg.x0) {
        cornerSegs.push({ ...seg, x1: cut });
      }
      if (seg.x1 > cut) {
        wallSegs.push({ ...seg, x0: cut });
      }
      continue;
    }
    wallSegs.push(seg);
  }
  return { wallSegs, cornerSegs };
};

const FadingGroup = ({
  normals,
  children,
}: {
  normals: Array<[number, number, number]>;
  children: ReactNode;
}) => {
  const group = useRef<Group>(null);
  const { camera } = useThree();
  const opacity = useRef(1);

  useFrame(() => {
    const cam = camera.position;
    const toCam = {
      x: cam.x - mm(ROOM.width / 2),
      z: cam.z - mm(ROOM.depth / 2),
    };
    const behind = normals.some((n) => toCam.x * n[0] + toCam.z * n[2] < -0.15);
    const target = behind ? 0 : 1;
    opacity.current += (target - opacity.current) * 0.12;
    if (target === 0 && opacity.current < 0.04) opacity.current = 0;
    if (target === 1 && opacity.current > 0.96) opacity.current = 1;

    if (!group.current) return;
    const visible = opacity.current > 0;
    group.current.visible = visible;
    if (!visible) return;

    group.current.traverse((obj: Object3D) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of mats as Material[]) {
        const mat = m as MeshStandardMaterial & {
          userData: { baseOpacity?: number };
        };
        if (!("opacity" in mat)) continue;
        if (mat.userData.baseOpacity == null) {
          mat.userData.baseOpacity = mat.opacity;
        }
        const base = mat.userData.baseOpacity;
        mat.transparent = opacity.current < 1 || base < 1;
        mat.opacity = base * opacity.current;
        mat.depthWrite = opacity.current > 0.5 && base > 0.5;
      }
    });
  });

  return <group ref={group}>{children}</group>;
};

const WallMeshes = ({ wall, segments }: { wall: WallId; segments: Seg[] }) => {
  const frame = wallFrame(wall);
  const thickness = wallThicknessOf(wall);
  const t = mm(thickness);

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
          frame.outward[0] * (-thickness / 2);
        const cz =
          frame.origin[1] +
          frame.along[1] * mid +
          frame.outward[1] * (-thickness / 2);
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
  const normal = wallNormal(wall);
  const frame = wallFrame(wall);
  const neverFade = frame.length <= ALWAYS_VISIBLE_WALL_MM;
  const seNormals: Array<[number, number, number]> = [
    wallNormal("east"),
    wallNormal("south"),
  ];

  const { fading, pinned, corner } = useMemo(() => {
    const all = buildSegments(wall);
    if (neverFade) {
      return { fading: [] as Seg[], pinned: all, corner: [] as Seg[] };
    }
    const fadingSegs: Seg[] = [];
    const pinnedSegs: Seg[] = [];
    for (const seg of all) {
      if (isDoorPier(wall, seg)) pinnedSegs.push(seg);
      else fadingSegs.push(seg);
    }
    const split = splitSeCorner(wall, fadingSegs);
    return { fading: split.wallSegs, pinned: pinnedSegs, corner: split.cornerSegs };
  }, [wall, neverFade]);

  const openings = ROOM.openings.filter((o) => o.wall === wall);
  const openingNodes = openings.map((o) =>
    o.kind === "window" ? (
      <Window
        key={o.id}
        opening={o}
        wallThickness={wallThicknessOf(wall)}
      />
    ) : (
      <Door
        key={o.id}
        opening={o}
        wallThickness={wallThicknessOf(wall)}
      />
    ),
  );

  if (neverFade) {
    return (
      <group>
        {pinned.length > 0 && <WallMeshes wall={wall} segments={pinned} />}
        {openingNodes}
      </group>
    );
  }

  return (
    <group>
      {pinned.length > 0 && <WallMeshes wall={wall} segments={pinned} />}
      {corner.length > 0 && (
        <FadingGroup normals={seNormals}>
          <WallMeshes wall={wall} segments={corner} />
        </FadingGroup>
      )}
      <FadingGroup normals={[normal]}>
        {fading.length > 0 && <WallMeshes wall={wall} segments={fading} />}
        {openingNodes}
      </FadingGroup>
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
      <Loggia />
      {walls.map((w) => (
        <FadingWall key={w} wall={w} />
      ))}
    </group>
  );
};
