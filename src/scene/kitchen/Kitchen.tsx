import { Outlines } from "@react-three/drei";
import { SPLASH_SOCKETS, UNITS, onFloor, type Unit } from "../../model/kitchen";
import { LedStrip } from "./LedStrip";
import { kelvinToRGB } from "./kelvin";
import { Outlets } from "../fixtures/Services";
import { useKitchen } from "../../state/useKitchen";
import { WALL_DEPTH, WALL_UNIT_BOTTOM, WORKTOP_HEIGHT, mm } from "../../model/units";
import { Hob, Hood, Sink, Tap } from "./Appliances";
import {
  BACKSPLASH_BOXES,
  CEILING_STRIPS,
  FILLER_BOXES,
  LED_STRIPS,
  PLINTH_BOXES,
  SPLASH_THICKNESS,
  WORKTOP_BOXES,
  WORKTOP_ID,
  onRun,
  runRotation,
  type Box,
} from "../../model/kitchenGeometry";
import { MappedBox } from "./MappedBox";
import { BLACK_EDGE, CARCASS, FRONT, useChromix } from "./materials";
import { UnitMesh } from "./UnitMesh";

const place = ({ position: [x, y, z], rotationY }: Box) => ({
  position: [mm(x), mm(y), mm(z)] as [number, number, number],
  rotation: [0, rotationY, 0] as [number, number, number],
});

const sizeOf = ({ size }: Box): [number, number, number] => [
  mm(size.width),
  mm(size.height),
  mm(size.depth),
];

const decorOf = ({ decorAt: [u, v] }: Box): [number, number] => [mm(u), mm(v)];

/** Decor on top, black compact core on every edge. */
const Worktop = () => {
  const decor = useChromix();
  const select = useKitchen((s) => s.select);
  const selected = useKitchen((s) => s.selectedId === WORKTOP_ID);
  const faces = [BLACK_EDGE, BLACK_EDGE, decor, BLACK_EDGE, BLACK_EDGE, BLACK_EDGE];
  return (
    <group
      onClick={(e) => {
        if (e.delta > 6) return;
        e.stopPropagation();
        select(WORKTOP_ID);
      }}
    >
      {WORKTOP_BOXES.map((b) => (
        <group key={b.id} {...place(b)}>
          <MappedBox size={sizeOf(b)} decorAt={decorOf(b)} material={faces} />
          {selected && (
            <mesh>
              <boxGeometry args={sizeOf(b)} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              <Outlines thickness={2} color="#4ea1ff" />
            </mesh>
          )}
        </group>
      ))}
      {BACKSPLASH_BOXES.map((b) => (
        <group key={b.id} {...place(b)}>
          <MappedBox size={sizeOf(b)} decorAt={decorOf(b)} material={decor} />
        </group>
      ))}
    </group>
  );
};

const SplashSockets = () => (
  <>
    {SPLASH_SOCKETS.map(({ id, run, at, y, count }) => {
      const [x, z] = onRun(run, at, SPLASH_THICKNESS);
      return (
        <group key={id} position={[mm(x), 0, mm(z)]} rotation={[0, runRotation(run), 0]}>
          <Outlets fixture={{ y, rows: [Array.from({ length: count }, () => "socket" as const)] }} />
        </group>
      );
    })}
  </>
);

const Boards = ({ boxes, material }: { boxes: Box[]; material: typeof CARCASS }) => (
  <>
    {boxes.map((b) => (
      <mesh key={b.id} {...place(b)} material={material}>
        <boxGeometry args={sizeOf(b)} />
      </mesh>
    ))}
  </>
);

const Fitted = ({ unit }: { unit: Unit }) => {
  const [x, z] = onRun(unit.run, unit.at + unit.width / 2, 0);
  const y = unit.fitted === "hood" ? WALL_UNIT_BOTTOM : WORKTOP_HEIGHT;
  return (
    <group position={[mm(x), mm(y), mm(z)]} rotation={[0, runRotation(unit.run), 0]}>
      {unit.fitted === "sink" && (
        <>
          <Sink />
          <Tap />
        </>
      )}
      {unit.fitted === "hob" && <Hob />}
      {unit.fitted === "hood" && <Hood />}
    </group>
  );
};

export const Kitchen = () => {
  const showWallUnits = useKitchen((s) => s.show.wallUnits);
  const units = UNITS.filter((u) => showWallUnits || onFloor(u));
  return (
    <group>
      {units.map((u) => (
        <group key={u.id}>
          <UnitMesh unit={u} />
          {u.fitted && <Fitted unit={u} />}
        </group>
      ))}
      <Worktop />
      <SplashSockets />
      <Boards boxes={PLINTH_BOXES} material={CARCASS} />
      <Boards boxes={FILLER_BOXES} material={FRONT} />
      {showWallUnits && <Boards boxes={CEILING_STRIPS} material={FRONT} />}
    </group>
  );
};

/** Light under the wall cabinets. */
export const UnderCabinetLights = () => {
  const show = useKitchen((s) => s.show.wallUnits);
  const on = useKitchen((s) => s.led.on);
  const tempK = useKitchen((s) => s.led.tempK);
  if (!show) return null;
  const color = kelvinToRGB(tempK);
  return (
    <>
      {LED_STRIPS.map(({ id, run, from, to }) => {
        const [x, z] = onRun(run, (from + to) / 2, WALL_DEPTH / 2);
        return (
          <LedStrip
            key={id}
            position={[mm(x), mm(WALL_UNIT_BOTTOM), mm(z)]}
            rotationY={runRotation(run)}
            length={to - from}
            depth={WALL_DEPTH}
            trimColor="#dfe4ea"
            lightColor={color}
            lightIntensity={28}
            glowIntensity={5}
            on={on}
          />
        );
      })}
    </>
  );
};
