import { useLayoutEffect } from "react";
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
/** Glazed strip: 90% of the leaf height, 25% of its width, set near the hinges. */
const GLASS_H_RATIO = 0.9;
const GLASS_W_RATIO = 0.25;
const GLASS_HINGE_MARGIN = 0.09;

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
  const innerZ = t / 2;

  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const openState = useKitchen((s) => s.open[opening.id]);

  // Entrance door defaults to open; double-click toggles it closed / open
  useLayoutEffect(() => {
    if (openState !== undefined) return;
    useKitchen.setState((s) => ({
      open: { ...s.open, [opening.id]: true },
    }));
  }, [opening.id, openState]);

  const leafRef = useOpenRotation(
    opening.id,
    "y",
    (85 * Math.PI) / 180,
    openSign,
    false,
  );

  // Leaf spans from the hinge (local x = 0) toward the free edge
  const lw = w - mm(20);
  const lh = h - mm(40);
  const d = mm(LEAF_THICKNESS);
  const toFree = swingLeft ? 1 : -1;
  const gw = lw * GLASS_W_RATIO;
  const gh = lh * GLASS_H_RATIO;
  const g0 = lw * GLASS_HINGE_MARGIN;
  const g1 = g0 + gw;
  // Signed local x of a span centre measured from the hinge
  const at = (from: number, to: number) => (toFree * (from + to)) / 2;

  return (
    <group position={[mm(cx), mm(y), mm(cz)]} rotation={[0, frame.rotationY, 0]}>
      {/* Dim hall behind the opening so it doesn't read as a hole in space */}
      <mesh position={[0, 0, -t / 2 - mm(600)]}>
        <planeGeometry args={[w + mm(400), h + mm(400)]} />
        <meshStandardMaterial color="#3c4046" roughness={1} />
      </mesh>
      <mesh position={[-(w / 2), 0, 0]}>
        <boxGeometry args={[mm(40), h, t]} />
        <meshStandardMaterial color={LINING} roughness={0.7} />
      </mesh>
      <mesh position={[w / 2, 0, 0]}>
        <boxGeometry args={[mm(40), h, t]} />
        <meshStandardMaterial color={LINING} roughness={0.7} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, mm(40), t]} />
        <meshStandardMaterial color={LINING} roughness={0.7} />
      </mesh>
      <group
        position={[swingLeft ? -w / 2 : w / 2, 0, innerZ]}
        onDoubleClick={(e) => {
          e.stopPropagation();
          toggleOpen(opening.id);
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <group ref={leafRef}>
          {/* Stile on the hinge side */}
          <mesh position={[at(0, g0), 0, 0]}>
            <boxGeometry args={[g0, lh, d]} />
            <meshStandardMaterial color={LEAF} roughness={0.45} />
          </mesh>
          {/* Stile from the glass to the handle edge */}
          <mesh position={[at(g1, lw), 0, 0]}>
            <boxGeometry args={[lw - g1, lh, d]} />
            <meshStandardMaterial color={LEAF} roughness={0.45} />
          </mesh>
          {/* Rails above and below the glazed strip */}
          <mesh position={[at(g0, g1), (lh + gh) / 4, 0]}>
            <boxGeometry args={[gw, (lh - gh) / 2, d]} />
            <meshStandardMaterial color={LEAF} roughness={0.45} />
          </mesh>
          <mesh position={[at(g0, g1), -(lh + gh) / 4, 0]}>
            <boxGeometry args={[gw, (lh - gh) / 2, d]} />
            <meshStandardMaterial color={LEAF} roughness={0.45} />
          </mesh>
          {/* Glazed strip, recessed into the leaf */}
          <mesh position={[at(g0, g1), 0, 0]}>
            <boxGeometry args={[gw - mm(24), gh - mm(24), mm(8)]} />
            <meshPhysicalMaterial
              color="#dfe6ea"
              transparent
              opacity={0.32}
              roughness={0.06}
              metalness={0}
              envMapIntensity={1.2}
            />
          </mesh>
          {/* Lever handle on the free edge */}
          <mesh
            position={[at(lw - mm(120), lw - mm(60)), -mm(50), d / 2 + mm(18)]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[mm(9), mm(9), mm(110), 12]} />
            <meshStandardMaterial color="#b9bcc0" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
