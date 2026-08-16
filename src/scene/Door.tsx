import { DoubleSide } from "three";
import { mm } from "../units";
import type { RoomOpening } from "../layout/types";
import { wallFrame } from "../layout/wallFrame";
import { useKitchen } from "../state/useKitchen";
import { useOpenRotation } from "../modules/useOpenAnimation";

type DoorOpening = Extract<RoomOpening, { kind: "door" }>;

type Props = {
  opening: DoorOpening;
  wallThickness: number;
};

const LEAF_THICKNESS = 40;
const LINING = "#f0f1f2";
const LEAF = "#f7f8f9";
const GLAZED_LEAF = "#1f1f21";
/** Interior casing face width (mm) — leaf sits inside this rebate. */
const INTERIOR_FRAME_MM = 50;
/** Running clearance between leaf and frame (mm). */
const LEAF_CLEAR_MM = 3;
/** Interior hall door: tall glazed strip near the hinges. */
const GLASS_H_RATIO = 0.9;
const GLASS_W_RATIO = 0.75;
const GLASS_HINGE_MARGIN = 0.08;

export const Door = ({ opening, wallThickness }: Props) => {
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
    "y",
    (85 * Math.PI) / 180,
    openSign,
    false,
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
  const d = mm(glazed ? 40 : LEAF_THICKNESS);
  const toFree = swingLeft ? 1 : -1;
  const fw = mm(glazed ? 50 : 0);
  const gw = glazed ? lw - fw * 2 : lw * GLASS_W_RATIO;
  const gh = glazed ? lh - fw * 2 : lh * GLASS_H_RATIO;
  const g0 = glazed ? fw : lw * GLASS_HINGE_MARGIN;
  const g1 = g0 + gw;
  const at = (from: number, to: number) => (toFree * (from + to)) / 2;
  const leafColor = glazed ? GLAZED_LEAF : LEAF;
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
      {!glazed && (
        <mesh position={[0, 0, -t / 2 - mm(600)]}>
          <planeGeometry args={[w + mm(400), h + mm(400)]} />
          <meshStandardMaterial color="#3c4046" roughness={1} />
        </mesh>
      )}

      {glazed ? (
        <>
          {/* Thin reveals — avoid z-fighting with the wall piers */}
          <mesh position={[-(w / 2) + mm(1), 0, 0]}>
            <boxGeometry args={[mm(2), h, t]} />
            <meshStandardMaterial color={GLAZED_LEAF} roughness={0.7} />
          </mesh>
          <mesh position={[w / 2 - mm(1), 0, 0]}>
            <boxGeometry args={[mm(2), h, t]} />
            <meshStandardMaterial color={GLAZED_LEAF} roughness={0.7} />
          </mesh>
          <mesh position={[0, h / 2 - mm(1), 0]}>
            <boxGeometry args={[w, mm(2), t]} />
            <meshStandardMaterial color={GLAZED_LEAF} roughness={0.7} />
          </mesh>
          <mesh position={[0, -(h / 2) + mm(6), 0]}>
            <boxGeometry args={[w, mm(12), t]} />
            <meshStandardMaterial color={GLAZED_LEAF} roughness={0.55} />
          </mesh>
        </>
      ) : (
        <>
          {/* Interior casing fully inside the opening so the leaf can
              meet it with only a paint clearance — no gap to the wall. */}
          <mesh position={[-(w / 2) + interiorFrame / 2, 0, 0]}>
            <boxGeometry args={[interiorFrame, h, t]} />
            <meshStandardMaterial color={LINING} roughness={0.7} />
          </mesh>
          <mesh position={[w / 2 - interiorFrame / 2, 0, 0]}>
            <boxGeometry args={[interiorFrame, h, t]} />
            <meshStandardMaterial color={LINING} roughness={0.7} />
          </mesh>
          <mesh position={[0, h / 2 - interiorFrame / 2, 0]}>
            <boxGeometry args={[w, interiorFrame, t]} />
            <meshStandardMaterial color={LINING} roughness={0.7} />
          </mesh>
        </>
      )}

      <group
        position={[hingeX, glazed ? 0 : -(leafClear / 2), leafZ]}
        onDoubleClick={(e) => {
          e.stopPropagation();
          toggleOpen(opening.id);
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <group ref={leafRef}>
          {glazed ? (
            <>
              <mesh position={[at(0, lw), (lh - fw) / 2, 0]}>
                <boxGeometry args={[lw, fw, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(0, lw), -(lh - fw) / 2, 0]}>
                <boxGeometry args={[lw, fw, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(0, fw), 0, 0]}>
                <boxGeometry args={[fw, lh - fw * 2, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(lw - fw, lw), 0, 0]}>
                <boxGeometry args={[fw, lh - fw * 2, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(fw, lw - fw), 0, 0]} renderOrder={2}>
                <boxGeometry args={[gw, gh, mm(6)]} />
                <meshPhysicalMaterial
                  color="#cfe8ff"
                  transparent
                  opacity={0.22}
                  roughness={0.05}
                  metalness={0}
                  depthWrite={false}
                  side={DoubleSide}
                  envMapIntensity={1.1}
                />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[at(0, g0), 0, 0]}>
                <boxGeometry args={[g0, lh, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(g1, lw), 0, 0]}>
                <boxGeometry args={[lw - g1, lh, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(g0, g1), (lh + gh) / 4, 0]}>
                <boxGeometry args={[gw, (lh - gh) / 2, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(g0, g1), -(lh + gh) / 4, 0]}>
                <boxGeometry args={[gw, (lh - gh) / 2, d]} />
                <meshStandardMaterial color={leafColor} roughness={0.45} />
              </mesh>
              <mesh position={[at(g0, g1), 0, 0]} renderOrder={2}>
                <boxGeometry args={[gw - mm(24), gh - mm(24), mm(8)]} />
                <meshPhysicalMaterial
                  color="#cfe8ff"
                  transparent
                  opacity={0.32}
                  roughness={0.05}
                  metalness={0}
                  depthWrite={false}
                  side={DoubleSide}
                  envMapIntensity={1.2}
                />
              </mesh>
            </>
          )}
          <mesh
            position={[at(lw - mm(120), lw - mm(60)), -mm(50), d / 2 + mm(18)]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[mm(9), mm(9), mm(110), 12]} />
            <meshStandardMaterial
              color="#b9bcc0"
              roughness={0.3}
              metalness={0.8}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
