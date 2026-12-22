import type { FixtureOf, OutletKind } from "../../model/fixtures";
import { mm } from "../../model/units";
import { CutBox } from "../flat/CutBox";

/** Standard pitch of joined flush sockets. */
const GANG = 71;
const PLATE = 81;

const White = () => <meshStandardMaterial color="#f7f7f5" roughness={0.45} />;

const OutletFace = ({ kind }: { kind: OutletKind }) => {
  if (kind === "switch") {
    return (
      <mesh position={[0, 0, mm(11)]} rotation={[0.05, 0, 0]}>
        <boxGeometry args={[mm(56), mm(56), mm(6)]} />
        <meshStandardMaterial color="#eeeeec" roughness={0.4} />
      </mesh>
    );
  }
  if (kind === "data") {
    return (
      <>
        {[-13, 13].map((x) => (
          <mesh key={x} position={[mm(x), 0, mm(11)]}>
            <boxGeometry args={[mm(15), mm(15), mm(2)]} />
            <meshStandardMaterial color="#26282b" roughness={0.6} />
          </mesh>
        ))}
      </>
    );
  }
  return (
    <>
      <mesh position={[0, 0, mm(10.5)]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[mm(20), mm(20), mm(1), 24]} />
        <meshStandardMaterial color="#d3d4d2" roughness={0.5} />
      </mesh>
      {[-9, 9].map((x) => (
        <mesh key={x} position={[mm(x), 0, mm(11.5)]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[mm(3), mm(3), mm(1), 10]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      ))}
    </>
  );
};

export const Outlets = ({
  fixture,
}: {
  fixture: Pick<FixtureOf<"outlets">, "y" | "rows">;
}) => (
  <group position={[0, mm(fixture.y), 0]}>
    {fixture.rows.map((row, r) => (
      <group key={r} position={[0, mm(((fixture.rows.length - 1) / 2 - r) * PLATE), 0]}>
        <mesh position={[0, 0, mm(5)]}>
          <boxGeometry args={[mm((row.length - 1) * GANG + PLATE), mm(PLATE), mm(10)]} />
          <White />
        </mesh>
        {row.map((kind, i) => (
          <group key={i} position={[mm((i - (row.length - 1) / 2) * GANG), 0, 0]}>
            <OutletFace kind={kind} />
          </group>
        ))}
      </group>
    ))}
  </group>
);

/** White metal door of the fuse box / manifold behind the hall wall. */
export const ServiceDoor = ({
  fixture,
  wallTop,
}: {
  fixture: FixtureOf<"service-door">;
  wallTop: number;
}) => {
  const { width, height, bottom } = fixture;
  const y = mm(bottom + height / 2);
  const top = mm(wallTop);
  return (
    <group>
      <CutBox position={[0, y, mm(5)]} size={[mm(width), mm(height), mm(10)]} top={top}>
        <meshStandardMaterial color="#dfe1e2" roughness={0.4} />
      </CutBox>
      <CutBox
        position={[0, y, mm(8)]}
        size={[mm(width - 40), mm(height - 40), mm(14)]}
        top={top}
      >
        <White />
      </CutBox>
      <CutBox
        position={[mm(width / 2 - 45), y, mm(18)]}
        size={[mm(16), mm(46), mm(8)]}
        top={top}
      >
        <meshStandardMaterial color="#c9cbcc" roughness={0.4} />
      </CutBox>
    </group>
  );
};

/** Tiled inspection hatch: only its joint shows. */
export const TiledHatch = ({ fixture }: { fixture: FixtureOf<"tiled-hatch"> }) => {
  const { width, height, bottom } = fixture;
  const lines: Array<[number, number, number, number]> = [
    [0, height / 2, width, 4],
    [0, -height / 2, width, 4],
    [-width / 2, 0, 4, height],
    [width / 2, 0, 4, height],
  ];
  return (
    <group position={[0, mm(bottom + height / 2), mm(5)]}>
      {lines.map(([x, y, w, h], i) => (
        <mesh key={i} position={[mm(x), mm(y), 0]}>
          <boxGeometry args={[mm(w), mm(h), mm(3)]} />
          <meshStandardMaterial color="#5c564e" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const Intercom = ({ fixture }: { fixture: FixtureOf<"intercom"> }) => (
  <group position={[0, mm(fixture.y), 0]}>
    <mesh position={[0, 0, mm(11)]}>
      <boxGeometry args={[mm(150), mm(125), mm(22)]} />
      <White />
    </mesh>
    <mesh position={[-mm(18), mm(6), mm(23)]}>
      <boxGeometry args={[mm(92), mm(74), mm(2)]} />
      <meshStandardMaterial color="#30363c" roughness={0.2} />
    </mesh>
  </group>
);

/** Grey service pipe or vent duct ending in the room. */
export const Pipe = ({ fixture }: { fixture: FixtureOf<"pipe"> }) => (
  <mesh
    position={[0, mm(fixture.y), mm(fixture.length / 2)]}
    rotation={[Math.PI / 2, 0, 0]}
  >
    <cylinderGeometry
      args={[mm(fixture.diameter / 2), mm(fixture.diameter / 2), mm(fixture.length), 28]}
    />
    <meshStandardMaterial color="#8d9196" roughness={0.5} metalness={0.35} />
  </mesh>
);

/** Washing machine tap. */
export const WallValve = ({ fixture }: { fixture: FixtureOf<"wall-valve"> }) => (
  <group position={[0, mm(fixture.y), 0]}>
    <mesh position={[0, 0, mm(35)]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[mm(11), mm(24), mm(70), 16]} />
      <meshStandardMaterial color="#d5d8db" metalness={0.55} roughness={0.22} />
    </mesh>
    <mesh position={[0, -mm(20), mm(60)]}>
      <cylinderGeometry args={[mm(9), mm(9), mm(34), 12]} />
      <meshStandardMaterial color="#d5d8db" metalness={0.55} roughness={0.22} />
    </mesh>
  </group>
);

/** Washing machine waste connection. */
export const WasteOutlet = ({ fixture }: { fixture: FixtureOf<"waste-outlet"> }) => (
  <group position={[0, mm(fixture.y), 0]}>
    <mesh position={[0, 0, mm(6)]}>
      <boxGeometry args={[mm(60), mm(100), mm(8)]} />
      <meshStandardMaterial color="#b9bcbe" metalness={0.5} roughness={0.35} />
    </mesh>
    <mesh position={[0, mm(12), mm(34)]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[mm(14), mm(16), mm(55), 14]} />
      <White />
    </mesh>
    <mesh position={[0, -mm(10), mm(55)]}>
      <cylinderGeometry args={[mm(11), mm(11), mm(45), 14]} />
      <White />
    </mesh>
  </group>
);

/** Point where the kitchen cables leave the wall. */
export const CableOutlet = ({ fixture }: { fixture: FixtureOf<"cable-outlet"> }) => (
  <mesh
    position={[0, mm(fixture.y), mm(4)]}
    rotation={[Math.PI / 2, 0, 0]}
  >
    <cylinderGeometry args={[mm(28), mm(28), mm(8), 20]} />
    <meshStandardMaterial color="#26282b" roughness={0.7} />
  </mesh>
);
