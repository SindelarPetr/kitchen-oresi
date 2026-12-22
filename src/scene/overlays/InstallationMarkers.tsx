import { Line } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace } from "three";
import {
  INSTALL_KINDS,
  INSTALL_POINTS,
  KITCHEN_CIRCUITS,
  KITCHEN_FEED,
  circuitRoute,
  installSelection,
  type InstallKind,
  type InstallPoint,
} from "../../model/installations";
import { ROOM } from "../../model/room";
import { WALL_HEIGHTS } from "../../model/wallHeight";
import { useKitchen } from "../../state/useKitchen";
import { mm } from "../../model/units";
import { SYMBOLS } from "../../plan/symbols";

const TEXTURE = 128;
/** Marker diameter, metres. */
const SIZE = 0.17;
/** Drawn over the cabinets, because half of the points sit behind them. */
const ON_TOP = 20;

const textures = new Map<InstallKind, CanvasTexture>();

/** White symbol on a disc in the colour of its kind. */
const markerTexture = (kind: InstallKind): CanvasTexture => {
  const cached = textures.get(kind);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TEXTURE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.beginPath();
    ctx.arc(TEXTURE / 2, TEXTURE / 2, TEXTURE / 2 - 5, 0, Math.PI * 2);
    ctx.fillStyle = INSTALL_KINDS[kind].color;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    const scale = (TEXTURE * 0.72) / 24;
    ctx.translate(TEXTURE * 0.14, TEXTURE * 0.14);
    ctx.scale(scale, scale);
    ctx.lineWidth = 2;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(new Path2D(SYMBOLS[kind]));
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  textures.set(kind, texture);
  return texture;
};

const Marker = ({ point }: { point: InstallPoint }) => {
  const select = useKitchen((s) => s.select);
  const selected = useKitchen((s) => s.selectedId === installSelection(point.id));
  const { at, kind, facing = [0, 0], y = 300 } = point;
  const size = SIZE * (selected ? 1.45 : 1);
  const hangs = kind === "light";
  // Over a lowered wall a marker has nothing behind it to show where it is
  const floats = useKitchen((s) => y > ROOM.height * WALL_HEIGHTS[s.walls].ratio);
  const { color } = INSTALL_KINDS[kind];
  return (
    <group position={[mm(at[0] + facing[0] * 60), 0, mm(at[1] + facing[1] * 60)]}>
      <sprite
        position={[0, mm(hangs ? y - 90 : y), 0]}
        scale={[size, size, 1]}
        renderOrder={ON_TOP + (selected ? 1 : 0)}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          select(installSelection(point.id));
        }}
      >
        <spriteMaterial map={markerTexture(kind)} depthTest={false} depthWrite={false} toneMapped={false} />
      </sprite>
      {(hangs || floats) && (
        <mesh position={[0, mm(y / 2), 0]}>
          <cylinderGeometry args={[0.003, 0.003, mm(y), 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.65} />
        </mesh>
      )}
      {/* The spot on the floor under a ceiling light */}
      {hangs && (
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.07, 0.09, 28]} />
          <meshBasicMaterial color={color} />
        </mesh>
      )}
    </group>
  );
};

/** Cable routes of the kitchen circuits, while their feed is selected. */
const CircuitRoutes = () => {
  const show = useKitchen((s) => s.selectedId === installSelection(KITCHEN_FEED.id));
  if (!show) return null;
  return (
    <>
      {KITCHEN_CIRCUITS.flatMap((c, i) =>
        c.ends.map((end) => (
          <Line
            key={`${c.id}-${end.label}`}
            points={circuitRoute(end, i * 35).map(([x, y, z]): [number, number, number] => [mm(x), mm(y), mm(z)])}
            color={c.color}
            lineWidth={3}
            depthTest={false}
            renderOrder={ON_TOP - 1}
          />
        )),
      )}
    </>
  );
};

/** Everything from the installation plan, as markers in the 3D scene. */
export const InstallationMarkers = () => {
  const show = useKitchen((s) => s.show.installations);
  if (!show) return null;
  return (
    <group>
      {INSTALL_POINTS.filter((p) => (p.y ?? 0) <= ROOM.height).map((p) => (
        <Marker key={p.id} point={p} />
      ))}
      <CircuitRoutes />
    </group>
  );
};
