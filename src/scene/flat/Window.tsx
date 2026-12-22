import { WINDOWS } from "../../model/windows";
import { mm } from "../../model/units";
import type { RoomOpening } from "../../model/types";
import { wallFrame } from "../../model/walls";
import { CutBox } from "./CutBox";
import { TwoToneBox } from "./TwoToneBox";

type WindowOpening = Extract<RoomOpening, { kind: "window" }>;

type Props = {
  opening: WindowOpening;
  wallThickness: number;
  /** Visible wall height (mm); the window is cut there with the wall. */
  wallTop: number;
};

/**
 * Window sits in the wall plane (same center as wall meshes).
 * Local +Z = into the room. Frame/glass are centered in the thickness
 * so they read flush with the wall, not floating indoors.
 */
export const Window = ({ opening, wallThickness, wallTop }: Props) => {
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
  const top = mm(wallTop - y);
  const fw = mm(type.frameWidth);
  const frameD = mm(80);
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
      <CutBox position={[-(w / 2), 0, 0]} size={[mm(2), h, t]} top={top}>
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </CutBox>
      <CutBox position={[w / 2, 0, 0]} size={[mm(2), h, t]} top={top}>
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </CutBox>
      <CutBox position={[0, h / 2, 0]} size={[w, mm(2), t]} top={top}>
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </CutBox>
      <CutBox position={[0, -h / 2, 0]} size={[w, mm(2), t]} top={top}>
        <meshStandardMaterial color="#ebe8e0" roughness={0.85} />
      </CutBox>

      {/* Frame centered in the wall thickness */}
      <TwoToneBox position={[0, h / 2 - fw / 2, 0]} size={[w, fw, frameD]} top={top} />
      <TwoToneBox position={[0, -(h / 2 - fw / 2), 0]} size={[w, fw, frameD]} top={top} />
      <TwoToneBox position={[-(w / 2 - fw / 2), 0, 0]} size={[fw, h - fw * 2, frameD]} top={top} />
      <TwoToneBox position={[w / 2 - fw / 2, 0, 0]} size={[fw, h - fw * 2, frameD]} top={top} />

      {type.mullions === "vertical" && (
        <TwoToneBox position={[mullionX, 0, 0]} size={[mm(type.mullionWidth), h - fw * 2, frameD]} top={top} />
      )}

      {/* Glass in the frame plane */}
      <CutBox position={[0, 0, 0]} size={[w - fw * 2, h - fw * 2, mm(6)]} top={top}>
        <meshPhysicalMaterial
          color="#eef5f6"
          transparent
          opacity={0.1}
          depthWrite={false}
          roughness={0.05}
          metalness={0}
          transmission={0}
        />
      </CutBox>

      {/* Floor-level French windows get a thin threshold, not a projecting sill */}
      {opening.sillHeight >= 80 ? (
        <>
          <CutBox position={[0, -h / 2 - mm(10), innerZ + sill / 2]} size={[w + mm(20), mm(20), sill]} top={top}>
            <meshStandardMaterial color="#ddd8d0" roughness={0.6} />
          </CutBox>
          <CutBox position={[0, -h / 2 - mm(8), outerZ - mm(15)]} size={[w + mm(10), mm(16), mm(40)]} top={top}>
            <meshStandardMaterial color="#d8d4cc" roughness={0.65} />
          </CutBox>
        </>
      ) : (
        <TwoToneBox position={[0, -h / 2, 0]} size={[w, mm(12), t]} top={top} />
      )}
    </group>
  );
};
