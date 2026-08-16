import { WINDOWS } from "../catalog";
import { mm } from "../units";
import type { RoomOpening } from "../layout/types";
import { wallFrame } from "../layout/wallFrame";

type WindowOpening = Extract<RoomOpening, { kind: "window" }>;

type Props = {
  opening: WindowOpening;
  wallThickness: number;
};

/**
 * Window sits in the wall plane (same center as wall meshes).
 * Local +Z = into the room. Frame/glass are centered in the thickness
 * so they read flush with the wall, not floating indoors.
 */
export const Window = ({ opening, wallThickness }: Props) => {
  const type = WINDOWS[opening.type];
  const frame = wallFrame(opening.wall);
  const mid = opening.x + opening.width / 2;
  const y = opening.sillHeight + opening.height / 2;
  const t = mm(wallThickness);
  // Match Wall.tsx: wall box center is outside the room by half thickness
  const cx =
    frame.origin[0] +
    frame.along[0] * mid +
    frame.outward[0] * (-wallThickness / 2);
  const cz =
    frame.origin[1] +
    frame.along[1] * mid +
    frame.outward[1] * (-wallThickness / 2);

  const w = mm(opening.width);
  const h = mm(opening.height);
  const fw = mm(type.frameWidth);
  const frameD = mm(50);
  const sill = mm(type.sillProjection);
  // Inner face of the wall is at local +t/2
  const innerZ = t / 2;
  const outerZ = -t / 2;

  const glassW = w - fw * 2;
  const [paneA, paneB] = opening.paneRatio ?? [1, 1];
  // Mullion after paneA from local -X (south wall: -X = east, +X = west / kitchen)
  const mullionX =
    -glassW / 2 + (paneA / (paneA + paneB)) * glassW;

  return (
    <group
      position={[mm(cx), mm(y), mm(cz)]}
      rotation={[0, frame.rotationY, 0]}
    >
      {/* Reveal faces through wall thickness */}
      <mesh position={[-(w / 2), 0, 0]}>
        <boxGeometry args={[mm(2), h, t]} />
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </mesh>
      <mesh position={[w / 2, 0, 0]}>
        <boxGeometry args={[mm(2), h, t]} />
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, mm(2), t]} />
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </mesh>
      <mesh position={[0, -h / 2, 0]}>
        <boxGeometry args={[w, mm(2), t]} />
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </mesh>

      {/* Frame centered in the wall thickness */}
      <mesh position={[0, h / 2 - fw / 2, 0]}>
        <boxGeometry args={[w, fw, frameD]} />
        <meshStandardMaterial color={type.frameColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, -(h / 2 - fw / 2), 0]}>
        <boxGeometry args={[w, fw, frameD]} />
        <meshStandardMaterial color={type.frameColor} roughness={0.5} />
      </mesh>
      <mesh position={[-(w / 2 - fw / 2), 0, 0]}>
        <boxGeometry args={[fw, h - fw * 2, frameD]} />
        <meshStandardMaterial color={type.frameColor} roughness={0.5} />
      </mesh>
      <mesh position={[w / 2 - fw / 2, 0, 0]}>
        <boxGeometry args={[fw, h - fw * 2, frameD]} />
        <meshStandardMaterial color={type.frameColor} roughness={0.5} />
      </mesh>

      {type.mullions === "vertical" && (
        <mesh position={[mullionX, 0, 0]}>
          <boxGeometry args={[mm(type.mullionWidth), h - fw * 2, mm(36)]} />
          <meshStandardMaterial color={type.frameColor} roughness={0.5} />
        </mesh>
      )}

      {/* Glass in the frame plane */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[w - fw * 2, h - fw * 2, mm(6)]} />
        <meshPhysicalMaterial
          color="#cfe8ff"
          transparent
          opacity={0.25}
          roughness={0.05}
          metalness={0}
          transmission={0}
        />
      </mesh>

      {/* Floor-level French windows get a thin threshold, not a projecting sill */}
      {opening.sillHeight >= 80 ? (
        <>
          <mesh position={[0, -h / 2 - mm(10), innerZ + sill / 2]}>
            <boxGeometry args={[w + mm(20), mm(20), sill]} />
            <meshStandardMaterial color="#ddd8d0" roughness={0.6} />
          </mesh>
          <mesh position={[0, -h / 2 - mm(8), outerZ - mm(15)]}>
            <boxGeometry args={[w + mm(10), mm(16), mm(40)]} />
            <meshStandardMaterial color="#d8d4cc" roughness={0.65} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, -h / 2, 0]}>
          <boxGeometry args={[w, mm(12), t]} />
          <meshStandardMaterial color={type.frameColor} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
};
