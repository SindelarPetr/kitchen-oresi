import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";

type LimbProps = {
  y: number;
  x?: number;
  z?: number;
  h: number;
  rTop: number;
  rBot: number;
  color: string;
  roughness?: number;
  rotation?: [number, number, number];
};

const Limb = ({
  y,
  x = 0,
  z = 0,
  h,
  rTop,
  rBot,
  color,
  roughness = 0.75,
  rotation = [0, 0, 0],
}: LimbProps) => (
  <mesh position={[x, y, z]} rotation={rotation}>
    <cylinderGeometry args={[rTop, rBot, h, 14]} />
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={0}
      envMapIntensity={0.2}
    />
  </mesh>
);

const Mat = ({
  color,
  roughness = 0.75,
  metalness = 0,
}: {
  color: string;
  roughness?: number;
  metalness?: number;
}) => (
  <meshStandardMaterial
    color={color}
    roughness={roughness}
    metalness={metalness}
    envMapIntensity={0.2}
  />
);

/** Soft architectural mannequin — scale reference, not a character. */
export const HumanFigure = () => {
  const show = useKitchen((s) => s.show.human);
  const heightMm = useKitchen((s) => s.humanHeight);
  if (!show) return null;

  const H = mm(heightMm);
  const headR = H * 0.062;
  const neckH = H * 0.035;
  const torsoH = H * 0.28;
  const hipH = H * 0.08;
  const upperLegH = H * 0.24;
  const lowerLegH = H * 0.24;
  const footH = H * 0.03;
  const upperArmH = H * 0.17;
  const lowerArmH = H * 0.15;
  const shoulderW = H * 0.22;
  const hipW = H * 0.16;
  const legSpread = hipW * 0.38;

  const ankleY = footH;
  const kneeY = ankleY + lowerLegH;
  const hipY = kneeY + upperLegH;
  const waistY = hipY + hipH;
  const shoulderY = waistY + torsoH;
  const neckY = shoulderY + neckH / 2;
  const headY = shoulderY + neckH + headR * 0.95;

  const skin = "#d4b59a";
  const shirt = "#6b7280";
  const pants = "#3f4654";
  const shoes = "#2a2d33";

  // Open floor toward the living side, facing the L-kitchen
  const x = mm(3200);
  const z = mm(2200);

  return (
    <group position={[x, 0, z]} rotation={[0, -Math.PI * 0.65, 0]}>
      {/* Soft contact disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[H * 0.14, 24]} />
        <meshStandardMaterial
          color="#1a1a1a"
          transparent
          opacity={0.12}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Feet */}
      <mesh position={[-legSpread, footH / 2, H * 0.02]}>
        <boxGeometry args={[H * 0.055, footH, H * 0.11]} />
        <Mat color={shoes} roughness={0.7} metalness={0.05} />
      </mesh>
      <mesh position={[legSpread, footH / 2, H * 0.02]}>
        <boxGeometry args={[H * 0.055, footH, H * 0.11]} />
        <Mat color={shoes} roughness={0.7} metalness={0.05} />
      </mesh>

      {/* Lower legs */}
      <Limb
        x={-legSpread}
        y={ankleY + lowerLegH / 2}
        h={lowerLegH}
        rTop={H * 0.028}
        rBot={H * 0.024}
        color={pants}
        roughness={0.82}
      />
      <Limb
        x={legSpread}
        y={ankleY + lowerLegH / 2}
        h={lowerLegH}
        rTop={H * 0.028}
        rBot={H * 0.024}
        color={pants}
        roughness={0.82}
      />

      {/* Upper legs */}
      <Limb
        x={-legSpread}
        y={kneeY + upperLegH / 2}
        h={upperLegH}
        rTop={H * 0.038}
        rBot={H * 0.03}
        color={pants}
        roughness={0.82}
      />
      <Limb
        x={legSpread}
        y={kneeY + upperLegH / 2}
        h={upperLegH}
        rTop={H * 0.038}
        rBot={H * 0.03}
        color={pants}
        roughness={0.82}
      />

      {/* Hips */}
      <mesh position={[0, hipY + hipH / 2, 0]}>
        <boxGeometry args={[hipW, hipH, H * 0.1]} />
        <Mat color={pants} roughness={0.82} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, waistY + torsoH / 2, 0]}>
        <boxGeometry args={[shoulderW * 0.85, torsoH, H * 0.12]} />
        <Mat color={shirt} roughness={0.78} />
      </mesh>
      {/* Shoulders */}
      <mesh
        position={[0, shoulderY - H * 0.02, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[H * 0.045, H * 0.045, shoulderW, 12]} />
        <Mat color={shirt} roughness={0.78} />
      </mesh>

      {/* Neck */}
      <Limb
        y={neckY}
        h={neckH}
        rTop={H * 0.028}
        rBot={H * 0.032}
        color={skin}
        roughness={0.72}
      />

      {/* Head + subtle face cue */}
      <mesh position={[0, headY, 0]}>
        <sphereGeometry args={[headR, 20, 16]} />
        <Mat color={skin} roughness={0.72} />
      </mesh>
      <mesh position={[0, headY + headR * 0.05, headR * 0.72]}>
        <sphereGeometry args={[headR * 0.22, 10, 8]} />
        <Mat color={skin} roughness={0.72} />
      </mesh>

      {/* Arms — relaxed at sides */}
      <group position={[-shoulderW / 2, shoulderY - H * 0.02, 0]}>
        <Limb
          y={-upperArmH / 2}
          h={upperArmH}
          rTop={H * 0.028}
          rBot={H * 0.024}
          color={shirt}
          roughness={0.78}
          rotation={[0.12, 0, 0.18]}
        />
        <group position={[-H * 0.02, -upperArmH, H * 0.02]}>
          <Limb
            y={-lowerArmH / 2}
            h={lowerArmH}
            rTop={H * 0.022}
            rBot={H * 0.018}
            color={skin}
            roughness={0.72}
            rotation={[0.25, 0, 0.08]}
          />
          <mesh position={[0, -lowerArmH - H * 0.02, H * 0.01]}>
            <sphereGeometry args={[H * 0.022, 10, 8]} />
            <Mat color={skin} roughness={0.72} />
          </mesh>
        </group>
      </group>
      <group position={[shoulderW / 2, shoulderY - H * 0.02, 0]}>
        <Limb
          y={-upperArmH / 2}
          h={upperArmH}
          rTop={H * 0.028}
          rBot={H * 0.024}
          color={shirt}
          roughness={0.78}
          rotation={[0.12, 0, -0.18]}
        />
        <group position={[H * 0.02, -upperArmH, H * 0.02]}>
          <Limb
            y={-lowerArmH / 2}
            h={lowerArmH}
            rTop={H * 0.022}
            rBot={H * 0.018}
            color={skin}
            roughness={0.72}
            rotation={[0.25, 0, -0.08]}
          />
          <mesh position={[0, -lowerArmH - H * 0.02, H * 0.01]}>
            <sphereGeometry args={[H * 0.022, 10, 8]} />
            <Mat color={skin} roughness={0.72} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
