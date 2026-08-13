import { useMemo } from "react";
import {
  ExtrudeGeometry,
  MeshPhysicalMaterial,
  Path,
  Shape,
  type BufferGeometry,
} from "three";
import { APPLIANCES, COUNTERTOPS } from "../catalog";
import { sinkBowlCenterZ } from "../layout/sinkLayout";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import type { ResolvedModule } from "../layout/types";

type Props = {
  module: ResolvedModule;
  sinkId: string;
};

/** CCW rounded rectangle (outer shape). */
const roundedRectCCW = (
  ctx: Shape | Path,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
};

/** CW rounded rectangle (holes must wind opposite the outer shape). */
const roundedRectCW = (
  ctx: Path,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.lineTo(x, y + h - radius);
  ctx.quadraticCurveTo(x, y + h, x + radius, y + h);
  ctx.lineTo(x + w - radius, y + h);
  ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - radius);
  ctx.lineTo(x + w, y + radius);
  ctx.quadraticCurveTo(x + w, y, x + w - radius, y);
  ctx.lineTo(x + radius, y);
};

const makeFrameGeo = (
  outerW: number,
  outerD: number,
  innerW: number,
  innerD: number,
  depth: number,
  cornerR: number,
): BufferGeometry => {
  const shape = new Shape();
  roundedRectCCW(shape, -outerW / 2, -outerD / 2, outerW, outerD, cornerR);
  const hole = new Path();
  roundedRectCW(hole, -innerW / 2, -innerD / 2, innerW, innerD, cornerR * 0.65);
  shape.holes.push(hole);
  const geo = new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(depth * 0.25, mm(5)),
    bevelSize: Math.min(depth * 0.2, mm(4)),
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.translate(0, 0, -depth);
  geo.rotateX(-Math.PI / 2);
  return geo;
};

const makeFloorGeo = (
  w: number,
  d: number,
  thickness: number,
  cornerR: number,
  drainR: number,
  drainZ: number,
): BufferGeometry => {
  const shape = new Shape();
  roundedRectCCW(shape, -w / 2, -d / 2, w, d, cornerR);
  const drain = new Path();
  const segments = 24;
  for (let i = 0; i <= segments; i++) {
    const a = -(i / segments) * Math.PI * 2;
    const x = Math.cos(a) * drainR;
    const y = Math.sin(a) * drainR + drainZ;
    if (i === 0) drain.moveTo(x, y);
    else drain.lineTo(x, y);
  }
  shape.holes.push(drain);
  const geo = new ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geo.translate(0, 0, -thickness);
  geo.rotateX(-Math.PI / 2);
  return geo;
};

const sinkMaterials = (
  material: string | undefined,
  color: string,
): { body: MeshPhysicalMaterial; drain: MeshPhysicalMaterial } => {
  if (material === "ceramic") {
    return {
      body: new MeshPhysicalMaterial({
        color,
        metalness: 0.02,
        roughness: 0.28,
        clearcoat: 0.55,
        clearcoatRoughness: 0.2,
        envMapIntensity: 0.7,
      }),
      drain: new MeshPhysicalMaterial({
        color: "#9aa1a9",
        metalness: 0.94,
        roughness: 0.38,
      }),
    };
  }
  if (material === "quartz") {
    return {
      body: new MeshPhysicalMaterial({
        color,
        metalness: 0.04,
        roughness: 0.42,
        clearcoat: 0.15,
        clearcoatRoughness: 0.4,
        envMapIntensity: 0.55,
      }),
      drain: new MeshPhysicalMaterial({
        color: "#6a6e74",
        metalness: 0.9,
        roughness: 0.4,
      }),
    };
  }
  return {
    body: new MeshPhysicalMaterial({
      color: color || "#c9ced4",
      metalness: 0.97,
      roughness: 0.2,
      envMapIntensity: 1.2,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
    }),
    drain: new MeshPhysicalMaterial({
      color: "#9aa1a9",
      metalness: 0.94,
      roughness: 0.38,
      envMapIntensity: 0.95,
    }),
  };
};

type BowlGeo = {
  bowlW: number;
  bowlD: number;
  bowlH: number;
  rim: number;
  drainR: number;
  drainZ: number;
  walls: BufferGeometry;
  floor: BufferGeometry;
  flange: BufferGeometry | null;
};

const makeBowl = (
  bowlW: number,
  bowlD: number,
  bowlH: number,
  mount: "over" | "under",
): BowlGeo => {
  const wall = mm(16);
  const rim = mm(mount === "over" ? 30 : 10);
  const cornerR = mm(30);
  const drainR = mm(42);
  const drainZ = bowlD * 0.1;
  const innerW = bowlW - wall * 2;
  const innerD = bowlD - wall * 2;
  return {
    bowlW,
    bowlD,
    bowlH,
    rim,
    drainR,
    drainZ,
    walls: makeFrameGeo(bowlW, bowlD, innerW, innerD, bowlH, cornerR),
    floor: makeFloorGeo(innerW, innerD, mm(3), cornerR * 0.55, drainR, drainZ),
    flange:
      mount === "over"
        ? makeFrameGeo(
            bowlW + rim * 2,
            bowlD + rim * 2,
            bowlW - mm(2),
            bowlD - mm(2),
            mm(7),
            cornerR + mm(8),
          )
        : null,
  };
};

const BowlMeshes = ({
  geo,
  body,
  drain,
}: {
  geo: BowlGeo;
  body: MeshPhysicalMaterial;
  drain: MeshPhysicalMaterial;
}) => (
  <group>
    {geo.flange && <mesh geometry={geo.flange} material={body} />}
    <mesh geometry={geo.walls} material={body} />
    <mesh geometry={geo.floor} material={body} position={[0, -geo.bowlH, 0]} />
    <mesh
      position={[0, -geo.bowlH + mm(1.5), geo.drainZ]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={drain}
    >
      <cylinderGeometry args={[geo.drainR * 0.95, geo.drainR * 0.95, mm(3), 24]} />
    </mesh>
    <mesh position={[0, -geo.bowlH - mm(10), geo.drainZ]} material={drain}>
      <cylinderGeometry args={[mm(20), mm(18), mm(20), 16]} />
    </mesh>
  </group>
);

export const Sink = ({ module, sinkId }: Props) => {
  const def = APPLIANCES[sinkId];
  const mount = useKitchen((s) => s.sinkMount);
  const countertopId = useKitchen((s) => s.countertop);

  const mats = useMemo(
    () => sinkMaterials(def?.sinkMaterial, def?.color ?? "#c9ced4"),
    [def],
  );

  const built = useMemo(() => {
    if (!def) return null;
    const bowls = def.bowls === 2 ? 2 : 1;
    const gap = mm(24);
    const overallW = mm(def.size.width);
    const bowlD = mm(def.size.depth);
    const bowlH = mm(Math.min(def.size.height, 200));
    const bowlW = bowls === 2 ? (overallW - gap) / 2 : overallW;
    const bowl = makeBowl(bowlW, bowlD, bowlH, mount);
    return { bowls, gap, bowlW, bowl };
  }, [def, mount]);

  if (!def || !built) return null;

  const ct = mm(COUNTERTOPS[countertopId]?.thickness ?? 40);
  const carcassTop = mm(module.size.height);
  const rimY = mount === "over" ? carcassTop + ct : carcassTop;
  const bowlZ = mm(sinkBowlCenterZ(module.size.depth, def.size.depth));
  const { bowls, gap, bowlW, bowl } = built;
  const offset = bowls === 2 ? (bowlW + gap) / 2 : 0;

  return (
    <group position={[0, rimY, bowlZ]}>
      {bowls === 1 ? (
        <BowlMeshes geo={bowl} body={mats.body} drain={mats.drain} />
      ) : (
        <>
          <group position={[-offset, 0, 0]}>
            <BowlMeshes geo={bowl} body={mats.body} drain={mats.drain} />
          </group>
          <group position={[offset, 0, 0]}>
            <BowlMeshes geo={bowl} body={mats.body} drain={mats.drain} />
          </group>
        </>
      )}
    </group>
  );
};
