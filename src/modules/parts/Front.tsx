import { Outlines } from "@react-three/drei";
import { useEffect } from "react";
import type { Material } from "three";
import type { FrontSpec, HandleId } from "../../catalog";
import { MappedBoxGeometry } from "../../materials/MappedBoxGeometry";
import { useKitchen } from "../../state/useKitchen";
import { FRONT_GAP, mm, PANEL } from "../../units";
import { useOpenRotation, useOpenTranslate } from "../useOpenAnimation";
import { JPull, J_PULL_H } from "./Handle";

type PullEdge = "top" | "bottom";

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
  /** Where the J-pull sits — top for base/drawers, bottom for wall/upper. */
  pullEdge?: PullEdge;
  /** When false, no J-groove (e.g. ceiling tops use press-to-open). */
  jPull?: boolean;
  hinge?: "left" | "right";
  selected?: boolean;
  onSelect?: () => void;
  onInspectDrawer?: (drawerIndex: number) => void;
  onToggleOpen?: () => void;
};

const showJPull = (handleId: HandleId, enabled = true) =>
  enabled && (handleId === "j-pull" || handleId === "handleless");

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

/** Fixed horizontal plank that splits a tall single drawer into two zones. */
const MidPlank = ({
  width,
  depth,
  material,
}: {
  width: number;
  depth: number;
  material: Material;
}) => (
  <mesh material={material}>
    <boxGeometry args={[width, mm(18), depth]} />
  </mesh>
);

/** Shallow cutlery organizer that rides inside the top drawer. */
const CutleryOrganizer = ({
  width,
  depth,
}: {
  width: number;
  depth: number;
}) => {
  const trayH = mm(28);
  const wall = mm(4);
  const slots = 5;
  const innerW = width - wall * 2;
  const slotGap = mm(3);
  const slotW = (innerW - slotGap * (slots - 1)) / slots;

  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[width, trayH, depth]} />
        <meshStandardMaterial color="#d8d6d0" roughness={0.75} metalness={0} />
      </mesh>
      {Array.from({ length: slots - 1 }, (_, i) => {
        const x = -innerW / 2 + slotW * (i + 1) + slotGap * i + slotGap / 2;
        return (
          <mesh key={i} position={[x, trayH * 0.15, 0]}>
            <boxGeometry args={[wall, trayH * 0.7, depth - wall * 2]} />
            <meshStandardMaterial
              color="#c4c1b8"
              roughness={0.8}
              metalness={0}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Nested cutlery drawer — recessed in the parent tray until double-clicked;
 * then it slides out on its own runners. Ignored by "Open all".
 */
const CutleryInnerDrawer = ({
  moduleId,
  parentDrawerId,
  width,
  depth,
  parentHeight,
  material,
}: {
  moduleId: string;
  parentDrawerId: string;
  width: number;
  depth: number;
  /** Parent tray height (same space the side walls use). */
  parentHeight: number;
  material: Material;
}) => {
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const parentOpen = useKitchen((s) => {
    const v = s.open[parentDrawerId];
    if (v === false) return false;
    if (v === true) return true;
    return Boolean(s.open.__all);
  });
  const cutleryOpen = useKitchen((s) => s.open[moduleId] === true);
  const pull = Math.min(depth * 0.55, mm(260));
  // Own id only — not __all, not the parent drawer
  const ref = useOpenTranslate(moduleId, pull, false);
  const trayW = width * 0.92;
  const trayD = Math.min(depth * 0.55, mm(280));
  const wall = mm(12);
  const h = mm(48);
  const y = parentHeight / 2 - h / 2 - mm(4);
  // Parked at the back of the parent tray while closed
  const zParked = -depth / 2 + trayD / 2 + mm(8);

  useEffect(() => {
    if (!parentOpen && cutleryOpen) {
      useKitchen.setState((s) => ({
        open: { ...s.open, [moduleId]: false },
      }));
    }
  }, [parentOpen, cutleryOpen, moduleId]);

  return (
    <group
      position={[0, y, zParked]}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!parentOpen) return;
        toggleOpen(moduleId);
      }}
    >
      <group ref={ref}>
        <mesh position={[0, -h / 2 + mm(6), 0]} material={material}>
          <boxGeometry args={[trayW, mm(10), trayD]} />
        </mesh>
        <mesh position={[-(trayW - wall) / 2, 0, 0]} material={material}>
          <boxGeometry args={[wall, h, trayD]} />
        </mesh>
        <mesh position={[(trayW - wall) / 2, 0, 0]} material={material}>
          <boxGeometry args={[wall, h, trayD]} />
        </mesh>
        <mesh position={[0, 0, -(trayD - wall) / 2]} material={material}>
          <boxGeometry args={[trayW - wall * 2, h, wall]} />
        </mesh>
        <group position={[0, mm(4), 0]}>
          <CutleryOrganizer
            width={trayW - wall * 2.2}
            depth={trayD - wall * 2.2}
          />
        </group>
      </group>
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
  divider,
  cutleryId,
  parentDrawerId,
}: {
  width: number;
  height: number;
  depth: number;
  material: Material;
  contents?: "trash";
  divider?: "mid-plank";
  /** When set, mounts a nested cutlery drawer with this open-state id. */
  cutleryId?: string;
  /** Parent drawer open-state id — cutlery only opens after this is open. */
  parentDrawerId?: string;
}) => {
  const wall = mm(16);
  const bottom = mm(12);
  const w = width * 0.9;
  // Under-sink waste: keep the box low so it clears the bowl when sliding.
  // Cutlery insert needs full height so the tray sits under the worktop.
  const h =
    contents === "trash"
      ? Math.min(height, mm(400))
      : cutleryId
        ? Math.max(height - mm(8), mm(40))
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
      {divider === "mid-plank" && (
        <group position={[0, 0, 0]}>
          <MidPlank
            width={w - wall * 2}
            depth={d - wall}
            material={material}
          />
        </group>
      )}
      {cutleryId && parentDrawerId && (
        <CutleryInnerDrawer
          moduleId={cutleryId}
          parentDrawerId={parentDrawerId}
          width={w - wall * 2}
          depth={d - wall}
          parentHeight={h}
          material={material}
        />
      )}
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
  handleId,
  pullEdge = "top",
  jPull: jPullEnabled = true,
}: {
  moduleId: string;
  w: number;
  h: number;
  material: Material;
  hinge?: "left" | "right";
  selected?: boolean;
  handleId: HandleId;
  pullEdge?: PullEdge;
  jPull?: boolean;
}) => {
  // Left hinge: −Y swings free edge into the room (+Z). Right hinge: +Y.
  const sign = hinge === "left" ? -1 : 1;
  const pivotX = hinge === "left" ? -w / 2 : w / 2;
  const ref = useOpenRotation(moduleId, "y", (95 * Math.PI) / 180, sign);
  const fw = w - mm(FRONT_GAP);
  const fh = h - mm(FRONT_GAP);
  const jPull = showJPull(handleId, jPullEnabled);
  const pullH = jPull ? J_PULL_H : 0;
  const slabH = fh - pullH;
  // Top pull: slab sits on the bottom of the opening; bottom pull: opposite.
  const slabCenterY =
    pullEdge === "bottom" ? pullH + slabH / 2 : slabH / 2;
  const pullY = pullEdge === "bottom" ? pullH : slabH;

  return (
    <group position={[pivotX, 0, 0]}>
      <group ref={ref}>
        <group position={[-pivotX, 0, 0]}>
          <mesh position={[0, slabCenterY, mm(PANEL) / 2]} material={material}>
            <MappedBoxGeometry args={[fw, slabH, mm(PANEL)]} />
            {selected && <Outlines thickness={2} color="#4ea1ff" />}
          </mesh>
          {jPull && (
            <group position={[0, pullY, 0]}>
              <JPull width={fw} material={material} edge={pullEdge} />
            </group>
          )}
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
  handleId,
  jPull: jPullEnabled = true,
}: {
  moduleId: string;
  w: number;
  h: number;
  material: Material;
  selected?: boolean;
  handleId: HandleId;
  jPull?: boolean;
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
  const jPull = showJPull(handleId, jPullEnabled);
  const pullH = jPull ? J_PULL_H : 0;
  const slabH = fh - pullH;

  return (
    <group position={[0, mm(FRONT_GAP) / 2, 0]}>
      <group ref={ref}>
        <mesh position={[0, slabH / 2, mm(PANEL) / 2]} material={material}>
          <MappedBoxGeometry args={[fw, slabH, mm(PANEL)]} />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
        {jPull && (
          <group position={[0, slabH, 0]}>
            <JPull width={fw} material={material} edge="top" />
          </group>
        )}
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
  divider,
  cutleryId,
  handleId,
  jPull: jPullEnabled = true,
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
  divider?: "mid-plank";
  cutleryId?: string;
  handleId: HandleId;
  jPull?: boolean;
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
  const jPull = showJPull(handleId, jPullEnabled);
  const pullH = jPull ? J_PULL_H : 0;
  const slabH = dh - pullH;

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
            divider={divider}
            cutleryId={cutleryId}
            parentDrawerId={moduleId}
          />
        </group>
        {/* One face outside; mid-plank divider (if any) lives only in the tray */}
        <mesh position={[0, -pullH / 2, mm(PANEL) / 2]} material={material}>
          {w >= 0.95 ? (
            <boxGeometry args={[w, slabH, mm(PANEL)]} />
          ) : (
            <MappedBoxGeometry args={[w, slabH, mm(PANEL)]} />
          )}
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
        {jPull && (
          <group position={[0, dh / 2 - pullH, 0]}>
            {w >= 0.95 ? (
              <>
                <group position={[-w / 4, 0, 0]}>
                  <JPull width={w / 2} material={material} edge="top" />
                </group>
                <group position={[w / 4, 0, 0]}>
                  <JPull width={w / 2} material={material} edge="top" />
                </group>
              </>
            ) : (
              <JPull width={w} material={material} edge="top" />
            )}
          </group>
        )}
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
  handleId,
  pullEdge = "top",
  jPull: jPullEnabled = true,
  hinge = "left",
  selected,
  onSelect,
  onInspectDrawer,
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
          handleId={handleId}
          pullEdge={pullEdge}
          jPull={jPullEnabled}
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
          handleId={handleId}
          jPull={jPullEnabled}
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
            handleId={handleId}
            pullEdge={pullEdge}
            jPull={jPullEnabled}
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
            handleId={handleId}
            pullEdge={pullEdge}
            jPull={jPullEnabled}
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
    const divider = front.divider;
    const insert = front.insert;
    return (
      <group>
        {splits.map((share, i) => {
          const slice = (h * share) / total;
          const dh = slice - mm(FRONT_GAP);
          const y = cursor + slice / 2;
          cursor += slice;
          const drawerId = `${moduleId}-d${i}`;
          // Cutlery lives in the top drawer only (first split from the bottom
          // is i=0 — drawers stack bottom→top, so the upper one is last).
          const isTop = i === splits.length - 1;
          const cutleryId =
            insert === "cutlery" && isTop ? `${drawerId}-cutlery` : undefined;
          return (
            <group
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                onInspectDrawer?.(i);
              }}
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
                divider={divider}
                cutleryId={cutleryId}
                handleId={handleId}
                jPull={jPullEnabled}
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
          // Freezer (bottom): pull on top. Fridge (upper): pull on bottom.
          const panelPull: PullEdge =
            i === 0 ? "top" : i === splits.length - 1 ? "bottom" : pullEdge;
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
                handleId={handleId}
                pullEdge={panelPull}
                jPull={jPullEnabled}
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
          <MappedBoxGeometry
            args={[w - mm(FRONT_GAP), h - mm(FRONT_GAP), mm(PANEL)]}
          />
          {selected && <Outlines thickness={2} color="#4ea1ff" />}
        </mesh>
      </group>
    );
  }

  return null;
};
