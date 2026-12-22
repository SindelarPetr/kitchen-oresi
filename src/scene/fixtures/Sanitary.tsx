import { useMemo } from "react";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import type { FixtureOf } from "../../model/fixtures";
import { PANEL, mm } from "../../model/units";
import { CutBox } from "../flat/CutBox";
import { DrawerFront } from "../kitchen/fronts";
import { CARCASS, FRONT } from "../kitchen/materials";
import { Ceramic, Chrome } from "./finishes";
import { dShape, loft, roundedRect } from "./loft";

/** Tiled false wall with a ledge; the tile faces are drawn over it. */
export const FalseWall = ({
  fixture,
  wallTop,
}: {
  fixture: FixtureOf<"false-wall">;
  wallTop: number;
}) => {
  const { width, depth, height } = fixture;
  return (
    <CutBox
      position={[0, mm(height / 2), mm(depth / 2)]}
      size={[mm(width), mm(height), mm(depth)]}
      top={mm(wallTop)}
    >
      <meshStandardMaterial color="#b3a99c" roughness={0.6} />
    </CutBox>
  );
};

export const Toilet = ({ fixture }: { fixture: FixtureOf<"toilet"> }) => {
  const { width, depth, top } = fixture;
  const [pan, lid] = useMemo(() => {
    const at = (y: number, w: number, d: number) => ({
      y,
      outline: dShape(width * w, depth * d),
    });
    return [
      loft([
        at(top - 335, 0.5, 0.5),
        at(top - 300, 0.68, 0.7),
        at(top - 220, 0.86, 0.87),
        at(top - 120, 0.96, 0.96),
        at(top - 32, 0.98, 0.98),
      ]),
      loft([
        at(top - 28, 1, 1),
        at(top - 8, 1, 1),
        at(top, 0.97, 0.985),
      ]),
    ];
  }, [width, depth, top]);
  return (
    <group>
      <mesh geometry={pan}>
        <Ceramic />
      </mesh>
      <mesh geometry={lid}>
        <Ceramic />
      </mesh>
    </group>
  );
};

export const FlushPlate = ({ fixture }: { fixture: FixtureOf<"flush-plate"> }) => (
  <group position={[0, mm(fixture.y), 0]}>
    <mesh position={[0, 0, mm(8)]}>
      <boxGeometry args={[mm(250), mm(160), mm(12)]} />
      <meshStandardMaterial color="#7d7f80" roughness={0.45} metalness={0.3} />
    </mesh>
    {[-38, 62].map((x, i) => (
      <mesh key={x} position={[mm(x), 0, mm(15)]}>
        <boxGeometry args={[mm(i === 0 ? 116 : 76), mm(56), mm(4)]} />
        <meshStandardMaterial color="#8b8d8e" roughness={0.35} metalness={0.4} />
      </mesh>
    ))}
  </group>
);

/** Hand spray on its valve, hose hanging down and back up. */
export const BidetSpray = ({ fixture }: { fixture: FixtureOf<"bidet-spray"> }) => {
  const hose = useMemo(() => {
    const points: Array<[number, number, number]> = [
      [0, -25, 40],
      [-6, -160, 48],
      [-24, -330, 60],
      [-52, -390, 66],
      [-74, -320, 66],
      [-72, -150, 72],
      [-60, 5, 78],
    ];
    return new TubeGeometry(
      new CatmullRomCurve3(points.map((p) => new Vector3(...p.map(mm)))),
      48,
      mm(7),
      8,
    );
  }, []);
  return (
    <group position={[0, mm(fixture.y), 0]}>
      <mesh position={[0, 0, mm(25)]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[mm(18), mm(32), mm(50), 20]} />
        <Chrome />
      </mesh>
      <mesh position={[-mm(58), mm(35), mm(78)]} rotation={[0.25, 0, 0]}>
        <cylinderGeometry args={[mm(14), mm(11), mm(95), 14]} />
        <Chrome />
      </mesh>
      <mesh geometry={hose}>
        <Chrome />
      </mesh>
    </group>
  );
};

/** Strip behind the bowl that carries the tap (plan). */
const TAP_LEDGE = 125;

/** Thickness of the washbasin's rim, which lies on the cabinet. */
const BASIN_RIM = 45;
/** How far the cabinet stays behind the rim, at the front and on each side. */
const RIM_OVERHANG = 10;
/** Low drawer box, so the upper drawer passes under the bowl. */
const DRAWER_BOX = 90;

/** White wall-hung cabinet with two drawers. */
const BasinCabinet = ({ fixture }: { fixture: FixtureOf<"basin"> }) => {
  const { id, cabinet } = fixture;
  const width = fixture.width - RIM_OVERHANG * 2;
  const height = fixture.top - BASIN_RIM - cabinet;
  const depth = fixture.depth - RIM_OVERHANG - PANEL;
  const drawer = height / 2;
  return (
    <group position={[0, mm(cabinet), 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} material={FRONT} position={[mm((s * (width - PANEL)) / 2), mm(height / 2), mm(depth / 2)]}>
          <boxGeometry args={[mm(PANEL), mm(height), mm(depth)]} />
        </mesh>
      ))}
      <mesh material={FRONT} position={[0, mm(PANEL / 2), mm(depth / 2)]}>
        <boxGeometry args={[mm(width - PANEL * 2), mm(PANEL), mm(depth)]} />
      </mesh>
      <mesh material={CARCASS} position={[0, mm(height / 2), mm(PANEL / 2)]}>
        <boxGeometry args={[mm(width - PANEL * 2), mm(height), mm(PANEL)]} />
      </mesh>
      {["lower", "upper"].map((name, i) => (
        <group key={name} position={[0, mm(drawer * i), mm(depth)]}>
          <DrawerFront
            id={`${id}-${name}`}
            width={mm(width)}
            height={mm(drawer)}
            depth={mm(depth)}
            box={i === 1 ? mm(DRAWER_BOX) : undefined}
            selected={false}
          />
        </group>
      ))}
    </group>
  );
};

export const Basin = ({ fixture }: { fixture: FixtureOf<"basin"> }) => {
  const { width, depth, top } = fixture;
  const body = useMemo(
    () =>
      loft([
        { y: top - 165, outline: roundedRect(width * 0.6, 40, depth * 0.78, 60) },
        { y: top - 110, outline: roundedRect(width * 0.78, 30, depth * 0.86, 60) },
        { y: top - BASIN_RIM, outline: roundedRect(width * 0.82, 25, depth * 0.88, 60) },
        { y: top - BASIN_RIM, outline: roundedRect(width, 0, depth, 35) },
        { y: top, outline: roundedRect(width, 0, depth, 35) },
        { y: top, outline: roundedRect(width - 50, TAP_LEDGE, depth - 25, 45) },
        { y: top - 80, outline: roundedRect(width - 90, TAP_LEDGE + 20, depth - 50, 60) },
        { y: top - 110, outline: roundedRect(width - 200, TAP_LEDGE + 80, depth - 110, 60) },
      ]),
    [width, depth, top],
  );
  return (
    <group>
      <BasinCabinet fixture={fixture} />
      <mesh geometry={body}>
        <Ceramic />
      </mesh>
      <mesh position={[0, mm(top - 107), mm(TAP_LEDGE + 120)]}>
        <cylinderGeometry args={[mm(22), mm(22), mm(6), 20]} />
        <Chrome />
      </mesh>
      <mesh position={[0, mm(top + 65), mm(65)]}>
        <cylinderGeometry args={[mm(21), mm(23), mm(130), 20]} />
        <Chrome />
      </mesh>
      <mesh position={[0, mm(top + 95), mm(125)]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
        <cylinderGeometry args={[mm(11), mm(13), mm(125), 14]} />
        <Chrome />
      </mesh>
    </group>
  );
};
