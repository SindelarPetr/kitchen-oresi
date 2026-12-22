import {
  FIXTURES,
  fixtureBottom,
  type Fixture,
} from "../../model/fixtures";
import { CEILING_LIGHTS } from "../../model/installations";
import { ROOM } from "../../model/room";
import type { WallId } from "../../model/types";
import { wallFrame } from "../../model/walls";
import { mm } from "../../model/units";
import { Convector, LadderRadiator, PanelRadiator } from "./Radiators";
import {
  Basin,
  BidetSpray,
  FalseWall,
  FlushPlate,
  Toilet,
} from "./Sanitary";
import { Shower, ShowerMixer } from "./Shower";
import {
  CableOutlet,
  Intercom,
  Outlets,
  Pipe,
  ServiceDoor,
  TiledHatch,
  WallValve,
  WasteOutlet,
} from "./Services";
import { TileFaces } from "./TileFaces";

const FixtureBody = ({ f, wallTop }: { f: Fixture; wallTop: number }) => {
  switch (f.kind) {
    case "panel-radiator":
      return <PanelRadiator fixture={f} />;
    case "convector":
      return <Convector fixture={f} />;
    case "ladder-radiator":
      return <LadderRadiator fixture={f} wallTop={wallTop} />;
    case "shower":
      return <Shower fixture={f} />;
    case "shower-mixer":
      return <ShowerMixer fixture={f} />;
    case "false-wall":
      return <FalseWall fixture={f} wallTop={wallTop} />;
    case "basin":
      return <Basin fixture={f} />;
    case "toilet":
      return <Toilet fixture={f} />;
    case "flush-plate":
      return <FlushPlate fixture={f} />;
    case "bidet-spray":
      return <BidetSpray fixture={f} />;
    case "outlets":
      return <Outlets fixture={f} />;
    case "intercom":
      return <Intercom fixture={f} />;
    case "service-door":
      return <ServiceDoor fixture={f} wallTop={wallTop} />;
    case "tiled-hatch":
      return <TiledHatch fixture={f} />;
    case "pipe":
      return <Pipe fixture={f} />;
    case "wall-valve":
      return <WallValve fixture={f} />;
    case "waste-outlet":
      return <WasteOutlet fixture={f} />;
    case "cable-outlet":
      return <CableOutlet fixture={f} />;
  }
};

/** The shower fittings stay above lowered walls, like the glass next to them. */
const staysVisible = (f: Fixture, wallTop: number) =>
  f.kind === "shower-mixer" || fixtureBottom(f) < wallTop;

/**
 * Everything fixed to one wall, cut at the same height as the wall. Local +X runs along the wall, +Z into the room.
 */
export const WallFixtures = ({
  wall,
  wallTop,
}: {
  wall: WallId;
  /** Visible wall height, mm. */
  wallTop: number;
}) => (
  <>
    <TileFaces wall={wall} wallTop={wallTop} />
    {FIXTURES.filter((f) => f.wall === wall && staysVisible(f, wallTop)).map(
      (f) => (
        <group
          key={f.id}
          position={[mm(f.at[0]), 0, mm(f.at[1])]}
          rotation={[0, wallFrame(wall).rotationY + (f.back ? Math.PI : 0), 0]}
        >
          <FixtureBody f={f} wallTop={wallTop} />
        </group>
      ),
    )}
  </>
);

const CABLE = 260;

/** Lamp cables hanging from the ceiling; only drawn while it is visible. */
export const CeilingOutlets = () => (
  <group>
    {CEILING_LIGHTS.map(({ id, at }) => (
      <group key={id} position={[mm(at[0]), mm(ROOM.height), mm(at[1])]}>
        <mesh position={[0, -mm(6), 0]}>
          <cylinderGeometry args={[mm(40), mm(40), mm(12), 24]} />
          <meshStandardMaterial color="#f4f4f2" roughness={0.6} />
        </mesh>
        <mesh position={[0, -mm(CABLE / 2), 0]}>
          <cylinderGeometry args={[mm(4), mm(4), mm(CABLE), 8]} />
          <meshStandardMaterial color="#26282b" roughness={0.7} />
        </mesh>
      </group>
    ))}
  </group>
);
