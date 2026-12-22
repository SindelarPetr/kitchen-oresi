import { LOGGIA } from "../../model/loggia";
import { ROOM } from "../../model/room";
import { mm } from "../../model/units";
import { loggiaFloorMap } from "../fixtures/textures";
import { useWallTop } from "./useWallTop";
import { CutBox } from "./CutBox";

const { x0: X0, x1: X1, z0: Z0, z1: Z1, parapet: PARAPET } = LOGGIA;
const PARAPET_H = 500;
const COPING = 40;
const RAIL_TOP = 1150;
const RAIL_BOTTOM = PARAPET_H + 140;
const SLAB = 80;
const BAR = 45;
const POST_PITCH = 1100;
/** Ceiling slab of the loggia above. */
const SOFFIT = 2450;

const STEEL = "#2f3236";
const RENDER = "#5d5a57";
const METAL = "#8f9397";

type Side = {
  /** Middle of the parapet's outer edge [x, z] mm. */
  at: [number, number];
  length: number;
  /** Turns local +Z to face the loggia. */
  rotationY: number;
};

const SIDES: Side[] = [
  { at: [X1, (Z0 + Z1) / 2], length: Z1 - Z0, rotationY: -Math.PI / 2 },
  // Stops at the inner face of the east parapet
  { at: [(X0 + X1 - PARAPET) / 2, Z1], length: X1 - PARAPET - X0, rotationY: Math.PI },
];

const Steel = () => (
  <meshStandardMaterial color={STEEL} roughness={0.5} metalness={0.4} />
);

/** Solid parapet, metal coping, and the steel rail frame with glass outside. */
const Parapet = ({ at, length, rotationY }: Side) => {
  const bays = Math.max(1, Math.round(length / POST_PITCH));
  const posts = Array.from(
    { length: bays + 1 },
    (_, i) => (i / bays - 0.5) * (length - BAR),
  );
  const railZ = 90;
  return (
    <group position={[mm(at[0]), 0, mm(at[1])]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, mm(PARAPET_H / 2 - COPING / 2), mm(PARAPET / 2)]}>
        <boxGeometry args={[mm(length), mm(PARAPET_H - COPING), mm(PARAPET - 30)]} />
        <meshStandardMaterial color={RENDER} roughness={0.95} />
      </mesh>
      <mesh position={[0, mm(PARAPET_H - COPING / 2), mm(PARAPET / 2)]}>
        <boxGeometry args={[mm(length), mm(COPING), mm(PARAPET)]} />
        <meshStandardMaterial color={METAL} roughness={0.45} metalness={0.35} />
      </mesh>
      {[RAIL_TOP - BAR / 2, RAIL_BOTTOM].map((y) => (
        <mesh key={y} position={[0, mm(y), mm(railZ)]}>
          <boxGeometry args={[mm(length), mm(BAR), mm(BAR)]} />
          <Steel />
        </mesh>
      ))}
      {posts.map((x, i) => (
        <group key={x} position={[mm(x), 0, 0]}>
          <mesh position={[0, mm((RAIL_TOP + RAIL_BOTTOM) / 2), mm(railZ)]}>
            <boxGeometry args={[mm(BAR), mm(RAIL_TOP - RAIL_BOTTOM), mm(BAR)]} />
            <Steel />
          </mesh>
          {/* Bracket over the coping and down the inner face */}
          {i > 0 && i < bays && (
            <>
              <mesh position={[0, mm(RAIL_BOTTOM), mm((railZ + PARAPET + 25) / 2)]}>
                <boxGeometry args={[mm(BAR), mm(BAR), mm(PARAPET + 25 - railZ)]} />
                <Steel />
              </mesh>
              <mesh position={[0, mm(RAIL_BOTTOM - 180), mm(PARAPET + 10)]}>
                <boxGeometry args={[mm(BAR), mm(400), mm(30)]} />
                <Steel />
              </mesh>
            </>
          )}
        </group>
      ))}
      <mesh position={[0, mm((RAIL_TOP + PARAPET_H) / 2), mm(railZ - 45)]} renderOrder={2}>
        <boxGeometry args={[mm(length), mm(RAIL_TOP - PARAPET_H - 40), mm(12)]} />
        <meshPhysicalMaterial
          color="#eef5f6"
          transparent
          opacity={0.1}
          roughness={0.08}
          metalness={0}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

/** Dark insulated side wall of the bedroom wing. */
const SideWall = () => {
  const top = useWallTop("bed-south-east");
  return (
    <CutBox
      position={[mm((X0 + X1) / 2), mm(ROOM.height / 2), mm(Z0 / 2)]}
      size={[mm(X1 - X0), mm(ROOM.height), mm(Z0)]}
      top={mm(top)}
    >
      <meshStandardMaterial color="#5a5d61" roughness={0.9} />
    </CutBox>
  );
};

export const Loggia = ({ covered }: { covered: boolean }) => (
  <group>
    <mesh position={[mm((X0 + X1) / 2), -mm(SLAB / 2 + 5), mm((Z0 + Z1) / 2)]}>
      <boxGeometry args={[mm(X1 - X0), mm(SLAB), mm(Z1 - Z0)]} />
      <meshStandardMaterial color="#9a9c9d" roughness={0.88} />
    </mesh>
    {/* Tiles on the slab, up to the parapets */}
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[mm((X0 + X1 - PARAPET) / 2), -mm(2), mm((Z0 + Z1 - PARAPET) / 2)]}
      receiveShadow
    >
      <planeGeometry args={[mm(X1 - PARAPET - X0), mm(Z1 - PARAPET - Z0)]} />
      <meshStandardMaterial map={loggiaFloorMap()} roughness={0.8} envMapIntensity={0.5} />
    </mesh>
    {SIDES.map((side) => (
      <Parapet key={side.rotationY} {...side} />
    ))}
    <SideWall />
    {covered && (
      <mesh position={[mm((X0 + X1) / 2), mm(SOFFIT + SLAB / 2), mm((Z0 + Z1) / 2)]}>
        <boxGeometry args={[mm(X1 - X0), mm(SLAB), mm(Z1 - Z0)]} />
        <meshStandardMaterial color="#54575b" roughness={0.9} />
      </mesh>
    )}
  </group>
);
