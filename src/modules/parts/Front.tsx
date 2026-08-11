import { Outlines } from "@react-three/drei";
import type { Material } from "three";
import type { FrontSpec, HandleId } from "../../catalog";
import { useKitchen } from "../../state/useKitchen";
import { FRONT_GAP, mm, PANEL } from "../../units";
import { useOpenRotation, useOpenTranslate } from "../useOpenAnimation";

type Props = {
  moduleId: string;
  width: number;
  height: number;
  depth: number;
  front: FrontSpec;
  material: Material;
  /** Drawer tray / box colour; defaults to front material. */
  drawerMaterial?: Material;
  handleId: HandleId;
  hinge?: "left" | "right";
  selected?: boolean;
  onSelect?: () => void;
  onToggleOpen?: () => void;
};

/** Pair of plastic waste bins that ride in a sink pull-out. */
const TrashBins = ({
  width,
  height,
  depth,
}: {
  width: number;
  height: number;
  depth: number;
}) => {
  const gap = mm(12);
  const binW = (width - gap) / 2;
  const binH = Math.min(height * 0.82, mm(400));
  const binD = Math.min(depth * 0.9, mm(400));
  const y = -height / 2 + binH / 2 + mm(14);

  const bin = (x: number, color: string) => (
    <group position={[x, y, 0]}>
      <mesh>
        <boxGeometry args={[binW, binH, binD]} />
        <meshStandardMaterial
          color={color}
          roughness={0.45}
          metalness={0.05}
          envMapIntensity={0.35}
        />
      </mesh>
      <mesh position={[0, binH * 0.06, 0]}>
        <boxGeometry args={[binW * 0.86, binH * 0.78, binD * 0.86]} />
        <meshStandardMaterial color="#2a2c2e" roughness={0.9} metalness={0} />
      </mesh>
      <mesh position={[0, binH / 2 - mm(4), 0]}>
        <boxGeometry args={[binW * 1.02, mm(8), binD * 1.02]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.08} />
      </mesh>
    </group>
  );

  return (
    <group>
      {bin(-(binW + gap) / 2, "#4a5560")}
      {bin((binW + gap) / 2, "#5a6570")}
    </group>
  );
};

/** Open-top drawer tray behind the front panel. */
const DrawerTray = ({
  width,
  height,
  depth,
  material,
  contents,
}: {
  width: number;
  height: number;
  depth: number;
  material: Material;
  contents?: "trash";
}) => {
  const wall = mm(16);
  const bottom = mm(12);
  const w = width * 0.9;
  // Under-sink waste: keep the box low so it clears the bowl when sliding
  const h =
    contents === "trash"
      ? Math.min(height, mm(400))
      : Math.max(height * 0.72, mm(40));
  const d = depth;
  const z = -d / 2 - mm(2);

  return (
    <group position={[0, 0, z]}>
      {/* Bottom */}
      <mesh position={[0, -h / 2 + bottom / 2, 0]} material={material}>
        <boxGeometry args={[w, bottom, d]} />
      </mesh>
      {/* Left */}
      <mesh position={[-(w - wall) / 2, 0, 0]} material={material}>
        <boxGeometry args={[wall, h, d]} />
      </mesh>
      {/* Right */}
      <mesh position={[(w - wall) / 2, 0, 0]} material={material}>
        <boxGeometry args={[wall, h, d]} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0, -(d - wall) / 2]} material={material}>
        <boxGeometry args={[w - wall * 2, h, wall]} />
      </mesh>
      {contents === "trash" && (
        <TrashBins width={w - wall * 2.5} height={h} depth={d - wall * 2} />
      )}
    </group>
  );
};

const DoorFront = ({
  moduleId,
  w,
  h,
  material,
  hinge = "left",
  selected,
}: {
  moduleId: string;
  w: number;
  h: number;
  material: Material;
  hinge?: "left" | "right";
  selected?: boolean;
}) => {
  // Left hinge: −Y swings free edge into the room (+Z). Right hinge: +Y.
  const sign = hinge === "left" ? -1 : 1;
  const pivotX = hinge === "left" ? -w / 2 : w / 2;
  const ref = useOpenRotation(moduleId, "y", (95 * Math.PI) / 180, sign);
  const fw = w - mm(FRONT_GAP);
  const fh = h - mm(FRONT_GAP);

  return (
    <group position={[pivotX, 0, 0]}>
      <group ref={ref}>
        <group position={[-pivotX, 0, 0]}>
          <mesh position={[0, h / 2, mm(PANEL) / 2]} material={material}>
            <boxGeometry args={[fw, fh, mm(PANEL)]} />
            {selected && <Outlines thickness={2} color="#4ea1ff" />}
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** Bottom-hinged panel — dishwasher / drop-down appliance door. */
const DropDoorFront = ({
  moduleId,
  w,
  h,
  material,
  selected,
}: {
  moduleId: string;
  w: number;
  h: number;
  material: Material;
  selected?: boolean;
}) => {
  // +X swings the top of the panel into the room (+Z)
  const ref = useOpenRotation(
    moduleId,
    "x",
    (70 * Math.PI) / 180,
    1,
    false,
  );
  const fw = w - mm(FRONT_GAP);
  const fh = h - mm(FRONT_GAP);

  return (
    <group position={[0, mm(FRONT_GAP) / 2, 0]}>
      <group ref={ref}>
        <mesh position={[0, fh / 2, mm(PANEL) / 2]} material={material}>
          <boxGeometry args={[fw, fh, mm(PANEL)]} />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
      </group>
    </group>
  );
};

const DrawerFront = ({
  moduleId,
  w,
  dh,
  y,
  depth,
  material,
  drawerMaterial,
  selected,
  contents,
}: {
  moduleId: string;
  w: number;
  dh: number;
  y: number;
  depth: number;
  material: Material;
  drawerMaterial: Material;
  selected?: boolean;
  contents?: "trash";
}) => {
  const carcassDepth = depth || 560;
  const pull = Math.min(mm(carcassDepth) * 0.65, mm(380));
  const ref = useOpenTranslate(moduleId, pull);
  // Waste pull-out stays shorter front-to-back so the back clears under the bowl
  const trayDepth =
    contents === "trash"
      ? Math.max(mm(carcassDepth - 200), mm(280))
      : Math.max(mm(carcassDepth - 60), mm(180));
  // Tray sits in the lower clear zone under the sink bowl
  const trayBoxH =
    contents === "trash" ? Math.min(dh * 0.55, mm(400)) : dh;
  const trayCenterY =
    contents === "trash" ? -dh / 2 + trayBoxH / 2 + mm(8) : 0;

  return (
    <group position={[0, y, 0]}>
      <group ref={ref}>
        <group position={[0, trayCenterY, 0]}>
          <DrawerTray
            width={w}
            height={trayBoxH}
            depth={trayDepth}
            material={drawerMaterial}
            contents={contents}
          />
        </group>
        <mesh position={[0, 0, mm(PANEL) / 2]} material={material}>
          <boxGeometry args={[w, dh, mm(PANEL)]} />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
      </group>
    </group>
  );
};

export const Front = ({
  moduleId,
  width,
  height,
  depth,
  front,
  material,
  drawerMaterial,
  hinge = "left",
  selected,
  onSelect,
  onToggleOpen,
}: Props) => {
  const w = mm(width);
  const h = mm(height);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const trayMaterial = drawerMaterial ?? material;

  if (front.type === "none" || front.type === "open") return null;

  const handlers = {
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect?.();
    },
    onDoubleClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onToggleOpen?.();
    },
  };

  if (front.type === "door") {
    return (
      <group {...handlers}>
        <DoorFront
          moduleId={moduleId}
          w={w}
          h={h}
          material={material}
          hinge={hinge}
          selected={selected}
        />
      </group>
    );
  }

  if (front.type === "dropDoor") {
    return (
      <group {...handlers}>
        <DropDoorFront
          moduleId={moduleId}
          w={w}
          h={h}
          material={material}
          selected={selected}
        />
      </group>
    );
  }

  if (front.type === "doubleDoor") {
    const half = w / 2;
    return (
      <group {...handlers}>
        <group position={[-half / 2, 0, 0]}>
          <DoorFront
            moduleId={`${moduleId}-L`}
            w={half}
            h={h}
            material={material}
            hinge="left"
            selected={selected}
          />
        </group>
        <group position={[half / 2, 0, 0]}>
          <DoorFront
            moduleId={`${moduleId}-R`}
            w={half}
            h={h}
            material={material}
            hinge="right"
            selected={selected}
          />
        </group>
      </group>
    );
  }

  if (front.type === "drawers") {
    const splits = front.splits;
    const total = splits.reduce((a, b) => a + b, 0);
    let cursor = 0;
    const contents = front.contents;
    return (
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.();
        }}
      >
        {splits.map((share, i) => {
          const slice = (h * share) / total;
          const dh = slice - mm(FRONT_GAP);
          const y = cursor + slice / 2;
          cursor += slice;
          const drawerId = `${moduleId}-d${i}`;
          return (
            <group
              key={i}
              onDoubleClick={(e) => {
                e.stopPropagation();
                toggleOpen(drawerId);
              }}
            >
              <DrawerFront
                moduleId={drawerId}
                w={w - mm(FRONT_GAP)}
                dh={dh}
                y={y}
                depth={depth}
                material={material}
                drawerMaterial={trayMaterial}
                selected={selected}
                contents={contents}
              />
            </group>
          );
        })}
      </group>
    );
  }

  if (front.type === "stackedDoors") {
    const splits = front.splits;
    const total = splits.reduce((a, b) => a + b, 0);
    let cursor = 0;
    return (
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.();
        }}
      >
        {splits.map((share, i) => {
          const slice = (h * share) / total;
          const y0 = cursor;
          cursor += slice;
          const panelId = `${moduleId}-s${i}`;
          return (
            <group
              key={i}
              position={[0, y0, 0]}
              onDoubleClick={(e) => {
                e.stopPropagation();
                toggleOpen(panelId);
              }}
            >
              <DoorFront
                moduleId={panelId}
                w={w}
                h={slice}
                material={material}
                hinge={hinge}
                selected={selected}
              />
            </group>
          );
        })}
      </group>
    );
  }

  if (front.type === "applianceFront") {
    return (
      <group {...handlers}>
        <mesh position={[0, h / 2, mm(PANEL) / 2]} material={material}>
          <boxGeometry
            args={[w - mm(FRONT_GAP), h - mm(FRONT_GAP), mm(PANEL)]}
          />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
      </group>
    );
  }

  return null;
};
