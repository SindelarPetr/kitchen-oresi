import { useMemo } from "react";
import { PlaneGeometry } from "three";
import type { FixtureOf } from "../../model/fixtures";
import { mm } from "../../model/units";
import { CutBox } from "../flat/CutBox";
import { channelMap, slotMap } from "./textures";

type Radiator = FixtureOf<"panel-radiator" | "ladder-radiator" | "convector">;
type Props = { fixture: Radiator };

const ENAMEL = "#f4f5f6";
const CHANNEL_MM = 33;
const SLOT_MM = 16;

const Enamel = () => (
  <meshStandardMaterial color={ENAMEL} roughness={0.35} />
);

/** Plane whose texture repeats every `pitch` mm along its width. */
const useStripedPlane = (width: number, height: number, pitch: number) =>
  useMemo(() => {
    const g = new PlaneGeometry(mm(width), mm(height));
    const uv = g.attributes.uv;
    const repeats = Math.round(width / pitch);
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * repeats);
    return g;
  }, [width, height, pitch]);

/** Thermostatic head at the pipe end, on the far end along the wall. */
const Thermostat = ({ x, y, z }: { x: number; y: number; z: number }) => (
  <mesh position={[mm(x + 45), mm(y), mm(z)]} rotation={[0, 0, Math.PI / 2]}>
    <cylinderGeometry args={[mm(18), mm(22), mm(75), 16]} />
    <Enamel />
  </mesh>
);

/** Two pipes from the valve down to the floor. */
const FloorPipes = ({ x, y, z }: { x: number; y: number; z: number }) => (
  <>
    {[-25, 25].map((dx) => (
      <mesh key={dx} position={[mm(x + dx), mm(y / 2), mm(z)]}>
        <cylinderGeometry args={[mm(8), mm(8), mm(y), 10]} />
        <Enamel />
      </mesh>
    ))}
  </>
);

export const PanelRadiator = ({ fixture }: Props) => {
  const { width, height, depth, bottom } = fixture;
  const front = useStripedPlane(width - 20, height - 24, CHANNEL_MM);
  const grille = useStripedPlane(width - 16, 74, SLOT_MM);
  const body = depth - 40;
  const top = bottom + height;
  return (
    <group>
      <mesh position={[0, mm(bottom + height / 2), mm(40 + body / 2)]}>
        <boxGeometry args={[mm(width), mm(height), mm(body)]} />
        <Enamel />
      </mesh>
      <mesh geometry={front} position={[0, mm(bottom + height / 2), mm(depth + 1)]}>
        <meshStandardMaterial map={channelMap()} roughness={0.35} />
      </mesh>
      <mesh
        geometry={grille}
        position={[0, mm(top + 1), mm(40 + body / 2)]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial map={slotMap()} roughness={0.5} />
      </mesh>
      {[-0.35, 0.35].map((s) => (
        <mesh key={s} position={[mm(width * s), mm(bottom + height / 2), mm(20)]}>
          <boxGeometry args={[mm(30), mm(height * 0.7), mm(40)]} />
          <Enamel />
        </mesh>
      ))}
      <Thermostat x={width / 2} y={top - 45} z={40 + body / 2} />
      <FloorPipes x={width / 2 - 60} y={bottom} z={40 + body / 2} />
    </group>
  );
};

/** Low bench-type heater standing on feet in front of the glazing. */
export const Convector = ({ fixture }: Props) => {
  const { width, height, depth, bottom } = fixture;
  const grille = useStripedPlane(width - 30, depth - 40, SLOT_MM);
  return (
    <group>
      <mesh position={[0, mm(bottom + height / 2), mm(depth / 2)]}>
        <boxGeometry args={[mm(width), mm(height), mm(depth)]} />
        <Enamel />
      </mesh>
      <mesh
        geometry={grille}
        position={[0, mm(bottom + height + 1), mm(depth / 2)]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshStandardMaterial map={slotMap()} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[mm(s * (width / 2 - 180)), mm(bottom / 2), mm(depth / 2)]}
        >
          <boxGeometry args={[mm(50), mm(bottom), mm(depth - 40)]} />
          <Enamel />
        </mesh>
      ))}
      <Thermostat x={width / 2} y={bottom + height - 40} z={depth / 2} />
      <FloorPipes x={width / 2 - 70} y={bottom} z={depth / 2} />
    </group>
  );
};

/** Bars per block, bottom to top, with a towel gap between the blocks. */
const LADDER_BLOCKS = [15, 9, 6];
const LADDER_GAP = 90;
const RAIL = 36;

export const LadderRadiator = ({
  fixture,
  wallTop,
}: Props & { wallTop: number }) => {
  const { width, height, depth, bottom } = fixture;
  const bars = useMemo(() => {
    const count = LADDER_BLOCKS.reduce((a, b) => a + b, 0);
    const gaps = LADDER_BLOCKS.length - 1;
    const pitch = (height - 80 - gaps * LADDER_GAP) / (count - 1 - gaps);
    let y = bottom + 40;
    return LADDER_BLOCKS.flatMap((n, block) => {
      if (block > 0) y += LADDER_GAP - pitch;
      return Array.from({ length: n }, () => {
        const at = y;
        y += pitch;
        return at;
      });
    });
  }, [bottom, height]);
  const z = depth - 20;
  return (
    <group>
      {[-1, 1].map((s) => (
        <CutBox
          key={s}
          position={[mm((s * (width - RAIL)) / 2), mm(bottom + height / 2), mm(z)]}
          size={[mm(RAIL), mm(height), mm(RAIL)]}
          top={mm(wallTop)}
        >
          <Enamel />
        </CutBox>
      ))}
      {bars
        .filter((y) => y < wallTop - 12)
        .map((y) => (
          <mesh
            key={y}
            position={[0, mm(y), mm(z + 6)]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[mm(11), mm(11), mm(width - RAIL), 10]} />
            <Enamel />
          </mesh>
        ))}
      {[-1, 1].flatMap((s) =>
        [bottom + 120, bottom + height - 120]
          .filter((y) => y < wallTop - 15)
          .map((y) => (
            <mesh
              key={`${s}-${y}`}
              position={[mm((s * (width - RAIL)) / 2), mm(y), mm(z / 2)]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[mm(12), mm(12), mm(z), 10]} />
              <Enamel />
            </mesh>
          )),
      )}
      <FloorPipes x={0} y={bottom + 20} z={z} />
    </group>
  );
};
