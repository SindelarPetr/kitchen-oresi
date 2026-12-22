import { DoubleSide } from "three";
import { mm } from "../../model/units";
import type { RoomOpening } from "../../model/types";
import { wallFrame } from "../../model/walls";
import { useKitchen } from "../../state/useKitchen";
import { useOpenRotation } from "../useOpenAnimation";
import { personNear } from "../person/motion";
import { CutBox } from "./CutBox";
import { FRAME_OUTSIDE, TwoToneBox } from "./TwoToneBox";

type DoorOpening = Extract<RoomOpening, { kind: "door" }>;

type Props = {
  opening: DoorOpening;
  wallThickness: number;
  /** Visible wall height (mm); the door is cut there with the wall. */
  wallTop: number;
};

const LEAF_THICKNESS = 40;
/** Distance (m) from the doorway at which a door opens for the person. */
const OPENS_AT = 0.95;
/** The glass door swings into the room, so it has to be open sooner. */
const GLASS_OPENS_AT = 1.4;
const LINING = "#f0f1f2";
const LEAF = "#f7f8f9";
/** Interior casing face width (mm) — leaf sits inside this rebate. */
const INTERIOR_FRAME_MM = 50;
/** Running clearance between leaf and frame (mm). */
const LEAF_CLEAR_MM = 3;
/** Living-room door: tall glazed strip near the hinges. */
const GLASS_H_RATIO = 0.9;
const GLASS_W_RATIO = 0.75;
const GLASS_HINGE_MARGIN = 0.08;

export const Door = ({ opening, wallThickness, wallTop }: Props) => {
  const frame = wallFrame(opening.wall);
  const mid = opening.x + opening.width / 2;
  const y = opening.height / 2;
  const t = mm(wallThickness);
  // Same plane as Wall.tsx — centered in the wall thickness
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
  const swingLeft = opening.swing.includes("left");
  const openSign = swingLeft ? -1 : 1;
  const glazed = !!opening.glazed;
  // Hall leaf on the room face; loggia leaf centered in the opening.
  const leafZ = glazed ? 0 : t / 2;

  const toggleOpen = useKitchen((s) => s.toggleOpen);

  const leafRef = useOpenRotation(
    opening.id,
    { axis: "y", angle: (openSign * 85 * Math.PI) / 180 },
    {
      withAll: false,
      // Every door but the front door opens for the person walking through
      alsoOpen: () =>
        !opening.exterior && personNear(mm(cx), mm(cz), glazed ? GLASS_OPENS_AT : OPENS_AT),
    },
  );

  const interiorFrame = mm(INTERIOR_FRAME_MM);
  const leafClear = mm(LEAF_CLEAR_MM);
  // Interior: leaf fills the frame rebate. Loggia: almost full opening.
  const lw = glazed
    ? w - mm(8)
    : w - interiorFrame * 2 - leafClear;
  const lh = glazed
    ? h - mm(8)
    : h - interiorFrame - leafClear;
  const leafY = glazed ? 0 : -(leafClear / 2);
  // Cut height inside the door group and inside the leaf group
  const top = mm(wallTop - y);
  const leafTop = top - leafY;
  const handleY = -mm(50);
  const d = mm(glazed ? 70 : LEAF_THICKNESS);
  const toFree = swingLeft ? 1 : -1;
  const fw = mm(glazed ? 85 : 0);
  const gw = glazed ? lw - fw * 2 : lw * GLASS_W_RATIO;
  const gh = glazed ? lh - fw * 2 : lh * GLASS_H_RATIO;
  const g0 = glazed ? fw : lw * GLASS_HINGE_MARGIN;
  const g1 = g0 + gw;
  const at = (from: number, to: number) => (toFree * (from + to)) / 2;
  // The front door sits in a dark steel frame
  const lining = opening.exterior ? FRAME_OUTSIDE : LINING;
  // Hinge on the inner face of the casing (interior) or opening edge (loggia)
  const hingeX = glazed
    ? swingLeft
      ? -w / 2
      : w / 2
    : swingLeft
      ? -w / 2 + interiorFrame
      : w / 2 - interiorFrame;

  return (
    <group position={[mm(cx), mm(y), mm(cz)]} rotation={[0, frame.rotationY, 0]}>
      {glazed ? (
        <>
          {/* Thin reveals — avoid z-fighting with the wall piers */}
          <TwoToneBox position={[-(w / 2) + mm(1), 0, 0]} size={[mm(2), h, t]} top={top} />
          <TwoToneBox position={[w / 2 - mm(1), 0, 0]} size={[mm(2), h, t]} top={top} />
          <TwoToneBox position={[0, h / 2 - mm(1), 0]} size={[w, mm(2), t]} top={top} />
          <TwoToneBox position={[0, -(h / 2) + mm(6), 0]} size={[w, mm(12), t]} top={top} />
        </>
      ) : (
        <>
          {/* Interior casing fully inside the opening so the leaf can
              meet it with only a paint clearance — no gap to the wall. */}
          <CutBox position={[-(w / 2) + interiorFrame / 2, 0, 0]} size={[interiorFrame, h, t]} top={top}>
            <meshStandardMaterial color={lining} roughness={0.7} />
          </CutBox>
          <CutBox position={[w / 2 - interiorFrame / 2, 0, 0]} size={[interiorFrame, h, t]} top={top}>
            <meshStandardMaterial color={lining} roughness={0.7} />
          </CutBox>
          <CutBox position={[0, h / 2 - interiorFrame / 2, 0]} size={[w, interiorFrame, t]} top={top}>
            <meshStandardMaterial color={lining} roughness={0.7} />
          </CutBox>
        </>
      )}

      <group
        position={[hingeX, leafY, leafZ]}
        onDoubleClick={(e) => {
          e.stopPropagation();
          toggleOpen(opening.id);
        }}
      >
        <group ref={leafRef}>
          {glazed ? (
            <>
              <TwoToneBox position={[at(0, lw), (lh - fw) / 2, 0]} size={[lw, fw, d]} top={leafTop} />
              <TwoToneBox position={[at(0, lw), -(lh - fw) / 2, 0]} size={[lw, fw, d]} top={leafTop} />
              <TwoToneBox position={[at(0, fw), 0, 0]} size={[fw, lh - fw * 2, d]} top={leafTop} />
              <TwoToneBox position={[at(lw - fw, lw), 0, 0]} size={[fw, lh - fw * 2, d]} top={leafTop} />
              <CutBox position={[at(fw, lw - fw), 0, 0]} size={[gw, gh, mm(6)]} top={leafTop} renderOrder={2}>
                <meshPhysicalMaterial
                  color="#eef5f6"
                  transparent
                  opacity={0.1}
                  roughness={0.05}
                  metalness={0}
                  depthWrite={false}
                  side={DoubleSide}
                  envMapIntensity={1.1}
                />
              </CutBox>
            </>
          ) : opening.exterior ? (
            <TwoToneBox position={[at(0, lw), 0, 0]} size={[lw, lh, d]} top={leafTop} />
          ) : !opening.glassStrip ? (
            <CutBox position={[at(0, lw), 0, 0]} size={[lw, lh, d]} top={leafTop}>
              <meshStandardMaterial color={LEAF} roughness={0.45} />
            </CutBox>
          ) : (
            <>
              <CutBox position={[at(0, g0), 0, 0]} size={[g0, lh, d]} top={leafTop}>
                <meshStandardMaterial color={LEAF} roughness={0.45} />
              </CutBox>
              <CutBox position={[at(g1, lw), 0, 0]} size={[lw - g1, lh, d]} top={leafTop}>
                <meshStandardMaterial color={LEAF} roughness={0.45} />
              </CutBox>
              <CutBox position={[at(g0, g1), (lh + gh) / 4, 0]} size={[gw, (lh - gh) / 2, d]} top={leafTop}>
                <meshStandardMaterial color={LEAF} roughness={0.45} />
              </CutBox>
              <CutBox position={[at(g0, g1), -(lh + gh) / 4, 0]} size={[gw, (lh - gh) / 2, d]} top={leafTop}>
                <meshStandardMaterial color={LEAF} roughness={0.45} />
              </CutBox>
              <CutBox position={[at(g0, g1), 0, 0]} size={[gw - mm(24), gh - mm(24), mm(8)]} top={leafTop} renderOrder={2}>
                <meshPhysicalMaterial
                  color="#eef5f6"
                  transparent
                  opacity={0.2}
                  roughness={0.05}
                  metalness={0}
                  depthWrite={false}
                  side={DoubleSide}
                  envMapIntensity={1.2}
                />
              </CutBox>
            </>
          )}
          {handleY < leafTop && (
            <mesh
              position={[at(lw - mm(120), lw - mm(60)), handleY, d / 2 + mm(18)]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[mm(9), mm(9), mm(110), 12]} />
              <meshStandardMaterial
                color="#b9bcc0"
                roughness={0.3}
                metalness={0.8}
              />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};
