import { Outlines } from "@react-three/drei";
import { useMemo, type ReactNode } from "react";
import { ExtrudeGeometry, Shape } from "three";
import { useKitchen } from "../../state/useKitchen";
import { FRONT_GAP, PANEL, mm } from "../../model/units";
import {
  BLACK_GLASS,
  CHROME,
  DARK_METAL,
  FRONT,
  INTERIOR,
  STEEL,
} from "./materials";
import { useOpenRotation, useOpenSlide } from "../useOpenAnimation";

/** All sizes here are in metres; the origin is the middle of the opening's bottom edge. */
type FrontProps = {
  id: string;
  width: number;
  height: number;
  selected: boolean;
};

const T = mm(PANEL);
const GAP = mm(FRONT_GAP);
const PULL_H = mm(30);
const RIGHT_ANGLE = Math.PI / 2;

const Selection = () => <Outlines thickness={2} color="#4ea1ff" />;

/** Double click opens; the click itself bubbles up to select the unit. */
const Openable = ({ id, children }: { id: string; children: ReactNode }) => {
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  return (
    <group
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(id);
      }}
    >
      {children}
    </group>
  );
};

/** Finger pull milled into the edge; y = 0 joins the slab. */
const FingerPull = ({ width, edge }: { width: number; edge: "top" | "bottom" }) => {
  const geometry = useMemo(() => {
    const lip = mm(9);
    const channel = mm(4);
    const s = new Shape();
    s.moveTo(0, 0);
    s.lineTo(T, 0);
    s.lineTo(T, lip);
    s.bezierCurveTo(T, lip + mm(4), channel + mm(5), lip + mm(2), channel, lip - mm(1));
    s.lineTo(channel, PULL_H);
    s.lineTo(0, PULL_H);
    s.lineTo(0, 0);
    const g = new ExtrudeGeometry(s, { depth: width, bevelEnabled: false, curveSegments: 10 });
    g.rotateY(-RIGHT_ANGLE);
    g.translate(width / 2, 0, 0);
    // Mirrored geometry would turn inside out, so turn the profile instead
    if (edge === "bottom") {
      g.rotateZ(Math.PI);
    }
    return g;
  }, [width, edge]);
  return <mesh geometry={geometry} material={FRONT} />;
};

/** Front board with an optional finger pull, standing on y = 0. */
const Slab = ({
  width,
  height,
  pull,
  selected,
}: {
  width: number;
  height: number;
  pull?: "top" | "bottom";
  selected: boolean;
}) => {
  const slab = height - (pull ? PULL_H : 0);
  const y0 = pull === "bottom" ? PULL_H : 0;
  return (
    <group>
      <mesh position={[0, y0 + slab / 2, T / 2]} material={FRONT}>
        <boxGeometry args={[width, slab, T]} />
        {selected && <Selection />}
      </mesh>
      {pull && (
        <group position={[0, pull === "bottom" ? PULL_H : slab, 0]}>
          <FingerPull width={width} edge={pull} />
        </group>
      )}
    </group>
  );
};

export const DoorFront = ({
  id,
  width,
  height,
  selected,
  hinge,
  pull,
  opens = 95,
}: FrontProps & { hinge: "left" | "right"; pull?: "top" | "bottom"; opens?: number }) => {
  const side = hinge === "left" ? -1 : 1;
  const ref = useOpenRotation(id, { axis: "y", angle: (side * opens * Math.PI) / 180 });
  const pivot = (side * width) / 2;
  return (
    <Openable id={id}>
      <group position={[pivot, GAP / 2, 0]}>
        <group ref={ref}>
          <group position={[-pivot, 0, 0]}>
            <Slab width={width - GAP} height={height - GAP} pull={pull} selected={selected} />
          </group>
        </group>
      </group>
    </Openable>
  );
};

const BOARD = mm(14);

export const DrawerFront = ({
  id,
  width,
  height,
  depth,
  box = height - mm(70),
  selected,
}: FrontProps & { depth: number; /** Height of the drawer itself. */ box?: number }) => {
  const ref = useOpenSlide(id, Math.min(depth * 0.7, mm(400)));
  const w = width - mm(60);
  const h = Math.max(box, mm(40));
  const d = depth - mm(60);
  const y = mm(20);
  return (
    <Openable id={id}>
      <group ref={ref}>
        <group position={[0, GAP / 2, 0]}>
          <Slab width={width - GAP} height={height - GAP} pull="top" selected={selected} />
        </group>
        <group position={[0, y, -d / 2]}>
          <mesh material={INTERIOR} position={[0, BOARD / 2, 0]}>
            <boxGeometry args={[w, BOARD, d]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} material={INTERIOR} position={[(s * (w - BOARD)) / 2, h / 2, 0]}>
              <boxGeometry args={[BOARD, h, d]} />
            </mesh>
          ))}
          <mesh material={INTERIOR} position={[0, h / 2, -(d - BOARD) / 2]}>
            <boxGeometry args={[w - BOARD * 2, h, BOARD]} />
          </mesh>
        </group>
      </group>
    </Openable>
  );
};

/** Dishwasher door behind a cabinet front. */
export const DropFront = ({ id, width, height, depth, selected }: FrontProps & { depth: number }) => {
  const ref = useOpenRotation(id, { axis: "x", angle: (80 * Math.PI) / 180 });
  const w = width - mm(20);
  const h = height - mm(20);
  return (
    <Openable id={id}>
      <mesh material={STEEL} position={[0, height / 2, -depth / 2 - mm(20)]}>
        <boxGeometry args={[w, h, depth - mm(60)]} />
      </mesh>
      <group position={[0, GAP / 2, 0]}>
        <group ref={ref}>
          <Slab width={width - GAP} height={height - GAP} pull="top" selected={selected} />
          <mesh material={STEEL} position={[0, height / 2, -mm(9)]}>
            <boxGeometry args={[w, h, mm(16)]} />
          </mesh>
        </group>
      </group>
    </Openable>
  );
};

const Knob = ({ x }: { x: number }) => (
  <group position={[x, 0, 0]} rotation={[RIGHT_ANGLE, 0, 0]}>
    <mesh material={CHROME} position={[0, mm(3), 0]}>
      <cylinderGeometry args={[mm(21), mm(22), mm(6), 28]} />
    </mesh>
    <mesh material={STEEL} position={[0, mm(14), 0]}>
      <cylinderGeometry args={[mm(15), mm(17), mm(20), 28]} />
    </mesh>
  </group>
);

/** Black glass microwave with its controls on the right; the door hangs on the left. */
export const MicrowaveFront = ({ id, width, height, selected }: FrontProps) => {
  const ref = useOpenRotation(id, { axis: "y", angle: (-85 * Math.PI) / 180 });
  const w = width - GAP;
  const h = height - GAP;
  const controls = mm(118);
  const door = w - controls - mm(2);
  const body = mm(299);
  const doorX = -w / 2 + door / 2;
  return (
    <Openable id={id}>
      <group position={[0, height / 2, 0]}>
        <mesh material={DARK_METAL} position={[0, 0, -body / 2]}>
          <boxGeometry args={[mm(544), mm(348), body]} />
        </mesh>
        <mesh material={BLACK_GLASS} position={[(w - controls) / 2, 0, T / 2]}>
          <boxGeometry args={[controls, h, T]} />
          {selected && <Selection />}
        </mesh>
        <group position={[(w - controls) / 2, 0, T + mm(0.6)]}>
          {/* Clock digits, then two rows of touch keys */}
          {[-22, -8, 8, 22].map((x) => (
            <mesh key={x} position={[mm(x), mm(105), 0]}>
              <planeGeometry args={[mm(8), mm(16)]} />
              <meshBasicMaterial color="#dfe8ee" />
            </mesh>
          ))}
          {[45, 10, -25, -60].flatMap((y) =>
            [-22, 22].map((x) => (
              <mesh key={`${x},${y}`} position={[mm(x), mm(y), 0]}>
                <planeGeometry args={[mm(16), mm(2.5)]} />
                <meshBasicMaterial color="#8d949b" />
              </mesh>
            )),
          )}
          <mesh material={DARK_METAL} position={[0, mm(-130), 0]}>
            <planeGeometry args={[controls - mm(28), mm(34)]} />
          </mesh>
        </group>
        <group position={[-w / 2, 0, 0]}>
          <group ref={ref}>
            <group position={[w / 2 + doorX, 0, 0]}>
              <mesh material={BLACK_GLASS} position={[0, 0, T / 2]}>
                <boxGeometry args={[door, h, T]} />
                {selected && <Selection />}
              </mesh>
              <mesh position={[0, 0, T + mm(0.6)]}>
                <planeGeometry args={[door - mm(110), h - mm(130)]} />
                <meshPhysicalMaterial color="#2c3034" roughness={0.12} metalness={0.3} envMapIntensity={1.2} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </Openable>
  );
};

/** Steel control panel with two knobs over a black glass door. */
export const OvenFront = ({ id, width, height, depth, selected }: FrontProps & { depth: number }) => {
  const ref = useOpenRotation(id, { axis: "x", angle: (80 * Math.PI) / 180 });
  const w = width - GAP;
  const panel = mm(105);
  const trim = mm(28);
  const door = height - panel - GAP * 1.5;
  const glass = door - trim;
  const windowH = glass - mm(150);
  return (
    <Openable id={id}>
      <mesh material={DARK_METAL} position={[0, height / 2, -depth / 2]}>
        <boxGeometry args={[w - mm(20), height - mm(20), depth - mm(30)]} />
      </mesh>
      <group position={[0, height - GAP / 2 - panel / 2, 0]}>
        <mesh material={STEEL} position={[0, 0, T / 2]}>
          <boxGeometry args={[w, panel, T]} />
          {selected && <Selection />}
        </mesh>
        <group position={[0, 0, T]}>
          <mesh material={BLACK_GLASS} position={[0, 0, mm(1)]}>
            <boxGeometry args={[mm(96), mm(56), mm(3)]} />
          </mesh>
          {/* Clock digits */}
          {[-22, -8, 8, 22].map((x) => (
            <mesh key={x} position={[mm(x), 0, mm(3)]}>
              <planeGeometry args={[mm(8), mm(16)]} />
              <meshBasicMaterial color="#d8573d" />
            </mesh>
          ))}
          <Knob x={-w * 0.27} />
          <Knob x={w * 0.27} />
        </group>
      </group>
      <group position={[0, GAP / 2, 0]}>
        <group ref={ref}>
          <mesh material={STEEL} position={[0, trim / 2, T / 2]}>
            <boxGeometry args={[w, trim, T]} />
          </mesh>
          <mesh material={BLACK_GLASS} position={[0, trim + glass / 2, T / 2]}>
            <boxGeometry args={[w, glass, T]} />
            {selected && <Selection />}
          </mesh>
          {/* See-through part of the door */}
          <mesh position={[0, trim + mm(60) + windowH / 2, T + mm(0.6)]}>
            <planeGeometry args={[w - mm(130), windowH]} />
            <meshPhysicalMaterial color="#34383c" roughness={0.12} metalness={0.3} envMapIntensity={1.2} />
          </mesh>
          {[0.36, 0.66].map((k) => (
            <mesh key={k} material={STEEL} position={[0, trim + mm(60) + windowH * k, T + mm(1.2)]}>
              <planeGeometry args={[w - mm(150), mm(3)]} />
            </mesh>
          ))}
          <mesh material={STEEL} position={[0, trim + glass - mm(38), T + mm(38)]}>
            <boxGeometry args={[w - mm(70), mm(18), mm(14)]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} material={STEEL} position={[s * (w / 2 - mm(55)), trim + glass - mm(38), T + mm(17)]}>
              <boxGeometry args={[mm(14), mm(14), mm(34)]} />
            </mesh>
          ))}
        </group>
      </group>
    </Openable>
  );
};
