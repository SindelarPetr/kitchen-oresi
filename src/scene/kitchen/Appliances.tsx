import { useMemo } from "react";
import {
  CatmullRomCurve3,
  Curve,
  ExtrudeGeometry,
  Path,
  Shape,
  TubeGeometry,
  Vector3,
} from "three";
import { HOB, HOOD, SINK } from "../../model/kitchen";
import { WALL_DEPTH, WORKTOP_THICKNESS, mm } from "../../model/units";
import { BLACK_GLASS, CHROME, DARK_METAL, HOB_GLASS, STEEL } from "./materials";

/**
 * Parts built into the worktop and the wall cabinets. Local origin: on the
 * wall, at the top of the worktop (or the underside of the hood cabinet).
 */

const roundedRect = (target: Shape | Path, w: number, d: number, r: number) => {
  const [x, y] = [-w / 2, -d / 2];
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y);
  target.quadraticCurveTo(x + w, y, x + w, y + r);
  target.lineTo(x + w, y + d - r);
  target.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  target.lineTo(x + r, y + d);
  target.quadraticCurveTo(x, y + d, x, y + d - r);
  target.lineTo(x, y + r);
  target.quadraticCurveTo(x, y, x + r, y);
};

/** Upright rounded ring, its top at y = 0. */
const ring = (w: number, d: number, wall: number, height: number, r: number) => {
  const shape = new Shape();
  roundedRect(shape, w, d, r);
  const hole = new Path();
  roundedRect(hole, w - wall * 2, d - wall * 2, Math.max(r - wall, mm(4)));
  shape.holes.push(hole);
  const g = new ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 12 });
  g.rotateX(Math.PI / 2);
  return g;
};

/** Steel bowl hanging under the worktop, with a flat rim around it. */
export const Sink = () => {
  const w = mm(SINK.width);
  const d = mm(SINK.depth);
  const h = mm(SINK.height);
  const { bowl, rim } = useMemo(
    () => ({
      bowl: ring(w - mm(4), d - mm(4), mm(6), h, mm(18)),
      rim: ring(mm(SINK.rim), mm(SINK.rim), mm(SINK.rim) / 2 - w / 2 + mm(4), mm(2), mm(10)),
    }),
    [w, d, h],
  );
  return (
    <group position={[0, 0, mm(SINK.fromWall) + d / 2]}>
      <mesh geometry={rim} material={STEEL} position={[0, mm(1.8), 0]} />
      <mesh geometry={bowl} material={STEEL} />
      <mesh material={STEEL} position={[0, -h + mm(1), 0]}>
        <boxGeometry args={[w - mm(8), mm(3), d - mm(8)]} />
      </mesh>
      <mesh material={DARK_METAL} position={[0, -h + mm(4), -d * 0.12]}>
        <cylinderGeometry args={[mm(38), mm(38), mm(3), 28]} />
      </mesh>
      <mesh material={CHROME} position={[0, -h + mm(6), -d * 0.12]}>
        <cylinderGeometry args={[mm(26), mm(26), mm(3), 28]} />
      </mesh>
    </group>
  );
};

const point = (y: number, z: number) => new Vector3(0, mm(y), mm(z));

/** Where the spray head hangs in front of the riser. */
const TAP_REACH = 211;
const TAP_TOP = 480;

/** Spring wound around a curve in the x = 0 plane. */
class Spring extends Curve<Vector3> {
  private readonly line: Curve<Vector3>;
  private readonly radius: number;
  private readonly turns: number;

  constructor(line: Curve<Vector3>, radius: number, turns: number) {
    super();
    this.line = line;
    this.radius = radius;
    this.turns = turns;
  }

  override getPoint(t: number, target = new Vector3()) {
    const at = this.line.getPointAt(t);
    const { y, z } = this.line.getTangentAt(t);
    const a = t * this.turns * Math.PI * 2;
    const [side, out] = [Math.cos(a) * this.radius, Math.sin(a) * this.radius];
    return target.set(at.x + side, at.y - z * out, at.z + y * out);
  }
}

/** Franke Maris Slim Semi-Pro: a hose in a spring, its spray head held by an arm. */
export const Tap = () => {
  const { hose, spring } = useMemo(() => {
    const line = new CatmullRomCurve3([
      point(250, 0), point(330, 0), point(405, 10), point(460, 50), point(TAP_TOP, TAP_REACH / 2),
      point(460, TAP_REACH - 50), point(405, TAP_REACH - 10), point(330, TAP_REACH), point(265, TAP_REACH),
    ]);
    return {
      hose: new TubeGeometry(line, 60, mm(7), 10),
      spring: new TubeGeometry(new Spring(line, mm(10), 68), 1100, mm(1.9), 5),
    };
  }, []);
  return (
    <group position={[0, 0, mm(48)]}>
      <mesh material={CHROME} position={[0, mm(3), 0]}>
        <cylinderGeometry args={[mm(24), mm(24), mm(6), 28]} />
      </mesh>
      <mesh material={CHROME} position={[0, mm(70), 0]}>
        <cylinderGeometry args={[mm(17), mm(17), mm(140), 24]} />
      </mesh>
      <mesh material={CHROME} position={[0, mm(195), 0]}>
        <cylinderGeometry args={[mm(11), mm(11), mm(115), 20]} />
      </mesh>
      {/* Lever on the side */}
      <mesh material={CHROME} position={[mm(28), mm(105), 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[mm(13), mm(13), mm(28), 20]} />
      </mesh>
      <mesh material={CHROME} position={[mm(62), mm(122), 0]} rotation={[0, 0, -1.05]}>
        <cylinderGeometry args={[mm(4), mm(5), mm(66), 12]} />
      </mesh>
      <mesh geometry={hose} material={DARK_METAL} />
      <mesh geometry={spring} material={CHROME} />
      {/* Holding arm and the spray head */}
      <mesh material={CHROME} position={[0, mm(232), mm(TAP_REACH / 2)]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[mm(6), mm(6), mm(TAP_REACH), 14]} />
      </mesh>
      <mesh material={CHROME} position={[0, mm(215), mm(TAP_REACH)]}>
        <cylinderGeometry args={[mm(13), mm(16), mm(110), 22]} />
      </mesh>
      <mesh material={DARK_METAL} position={[0, mm(158), mm(TAP_REACH)]}>
        <cylinderGeometry args={[mm(14), mm(14), mm(5), 22]} />
      </mesh>
    </group>
  );
};

const ZONES: Array<[number, number, number]> = [
  [-135, -95, 80],
  [135, -95, 72],
  [-135, 95, 72],
  [135, 85, 90],
];

/** Induction glass, level with the worktop. */
export const Hob = () => (
  <group position={[0, mm(1), mm(HOB.fromWall + HOB.depth / 2)]}>
    <mesh material={HOB_GLASS} position={[0, -mm(WORKTOP_THICKNESS / 2), 0]}>
      <boxGeometry args={[mm(HOB.width), mm(WORKTOP_THICKNESS), mm(HOB.depth)]} />
    </mesh>
    {ZONES.map(([x, z, r]) => (
      <mesh key={`${x},${z}`} position={[mm(x), mm(0.6), mm(z)]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[mm(r - 2), mm(r), 48]} />
        <meshStandardMaterial color="#5a5c60" roughness={0.5} />
      </mesh>
    ))}
    <mesh position={[0, mm(0.6), mm(HOB.depth / 2 - 24)]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[mm(190), mm(3)]} />
      <meshStandardMaterial color="#8b8e93" roughness={0.5} />
    </mesh>
  </group>
);

/** Built-in hood: only its black underside is visible. */
export const Hood = () => (
  <group position={[0, 0, mm(WALL_DEPTH / 2)]}>
    <mesh material={BLACK_GLASS} position={[0, -mm(4), 0]}>
      <boxGeometry args={[mm(HOOD.width), mm(8), mm(HOOD.depth)]} />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={i} material={DARK_METAL} position={[0, -mm(8.5), mm((i - 3) * 26 - 12)]}>
        <boxGeometry args={[mm(HOOD.width * 0.8), mm(1), mm(9)]} />
      </mesh>
    ))}
    <mesh position={[0, -mm(8.5), mm(HOOD.depth / 2 - 22)]}>
      <boxGeometry args={[mm(HOOD.width - 80), mm(1.5), mm(8)]} />
      <meshStandardMaterial color="#f5f7fa" emissive="#eef2f6" emissiveIntensity={0.7} />
    </mesh>
  </group>
);
