import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";
import {
  WARDROBE,
  WARDROBE_MIRROR,
  WARDROBE_SECTION,
  wardrobeDoorId,
  type WardrobeInside,
  type WardrobeLeaf,
} from "../../model/furniture";
import { ROOM } from "../../model/room";
import { FRONT_GAP, PANEL, mm } from "../../model/units";
import { CHROME, FRONT, INTERIOR } from "../kitchen/materials";
import { Board, HingedDoor } from "./cabinetParts";
import { Mirror } from "./Mirror";

const { width: W, depth: D, filler, plinth, topShelf, top, sections, mirror } = WARDROBE;
const S = WARDROBE_SECTION;
/** Clear width between two uprights. */
const INNER = S - PANEL;
/** The boxes end just behind the doors. */
const BODY = D - PANEL - 2;
const LEFT = -W / 2 + filler;
const DRAWER = 200;
const RAIL_DEPTH = BODY / 2;
const Shelf = ({ y }: { y: number }) => (
  <Board x={0} y={y} z={10} size={[INNER, PANEL, BODY - 40]} material={INTERIOR} />
);

const Rail = ({ y }: { y: number }) => (
  <mesh position={[0, mm(y), mm(RAIL_DEPTH)]} rotation={[0, 0, Math.PI / 2]} material={CHROME}>
    <cylinderGeometry args={[mm(13), mm(13), mm(INNER), 16]} />
  </mesh>
);

/** Closed drawers behind the doors, from the bottom up. */
const Drawers = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <Board
        key={i}
        x={0}
        y={plinth + PANEL + i * DRAWER + FRONT_GAP}
        z={20}
        size={[INNER - 50, DRAWER - FRONT_GAP * 2, BODY - 60]}
        material={FRONT}
      />
    ))}
    <Shelf y={plinth + PANEL + count * DRAWER} />
  </>
);

const Inside = ({ kind }: { kind: WardrobeInside }) => {
  switch (kind) {
    case "shelves":
      return [1, 2, 3, 4, 5].map((i) => <Shelf key={i} y={plinth + (i * (topShelf - plinth)) / 6} />);
    case "long":
      return (
        <>
          <Drawers count={2} />
          <Rail y={topShelf - 90} />
        </>
      );
    case "double":
      return (
        <>
          <Rail y={topShelf - 90} />
          <Shelf y={1150} />
          <Rail y={1080} />
        </>
      );
    case "drawers":
      return (
        <>
          <Drawers count={4} />
          {[1250, 1570, 1890].map((y) => (
            <Shelf key={y} y={y} />
          ))}
        </>
      );
  }
};

const DOOR = top - plinth;

const MIRROR_HEIGHT = WARDROBE_MIRROR.height;

/** Whether each mirrored door is open right now. Changes every frame, so outside React. */
const ajar = mirror.doors.map(() => false);
const isShut = (pane: number) => !ajar[pane];

/** Glass on one door; it reflects by itself only while the door is open. */
const MirrorPane = ({ pane, x, y, door }: { pane: number; x: number; y: number; door: RefObject<Group | null> }) => {
  useFrame(() => {
    ajar[pane] = Math.abs(door.current?.rotation.y ?? 0) > 0.001;
  });
  const { width } = WARDROBE_MIRROR;
  return (
    <>
      <Board x={x} y={y - MIRROR_HEIGHT / 2} size={[width, MIRROR_HEIGHT, mirror.thickness]} material={CHROME} />
      <Mirror xs={[x]} y={y} z={mirror.thickness + 0.5} width={width} height={MIRROR_HEIGHT} live={() => ajar[pane]} />
    </>
  );
};

const Leaf = ({ section, leaf }: { section: number; leaf: WardrobeLeaf }) => {
  const side = leaf === "L" ? -1 : 1;
  const w = S / 2;
  const pane = mirror.doors.indexOf(section * 2 + (leaf === "R" ? 1 : 0));
  return (
    <HingedDoor
      id={wardrobeDoorId(section, leaf)}
      piece="wardrobe"
      x={(side * S) / 2}
      depth={D}
      width={w}
      side={side}
      glass={(door) => pane >= 0 && <MirrorPane pane={pane} x={(-side * w) / 2} y={DOOR / 2} door={door} />}
    />
  );
};

/** Wall-to-wall wardrobe with hinged doors. Origin: middle of its back. */
export const Wardrobe = () => (
  <group>
    <Board x={0} y={plinth} size={[W - filler * 2, top - plinth, 8]} material={INTERIOR} />
    {Array.from({ length: sections.length + 1 }, (_, i) => {
      // The outer uprights stand inside the first and the last section
      const inset = i === 0 ? PANEL / 2 : i === sections.length ? -PANEL / 2 : 0;
      return <Board key={i} x={LEFT + i * S + inset} y={plinth} size={[PANEL, top - plinth, BODY]} />;
    })}
    {[plinth, topShelf - PANEL / 2, top - PANEL].map((y) => (
      <Board key={y} x={0} y={y} size={[W - filler * 2 - PANEL, PANEL, BODY - 2]} />
    ))}
    {/* Strips that close the wardrobe to the floor, the side walls and the ceiling */}
    <Board x={0} y={0} z={D - 70} size={[W - filler * 2, plinth, PANEL]} material={FRONT} />
    {[-1, 1].map((side) => (
      <Board
        key={side}
        x={(side * (W - filler)) / 2}
        y={0}
        z={D - PANEL * 2}
        size={[filler - 1, top, PANEL]}
        material={FRONT}
      />
    ))}
    <Board x={0} y={top} z={D - PANEL * 2} size={[W - 2, ROOM.height - top - 2, PANEL]} material={FRONT} />
    {/* Shut doors are in one plane, so they share one reflection */}
    <Mirror
      xs={WARDROBE_MIRROR.xs}
      y={(plinth + top) / 2}
      z={D + mirror.thickness + 0.5}
      width={WARDROBE_MIRROR.width}
      height={MIRROR_HEIGHT}
      live={isShut}
    />
    {sections.map((kind, i) => (
      <group key={kind} position={[mm(LEFT + (i + 0.5) * S), 0, 0]}>
        <Inside kind={kind} />

        {(["L", "R"] as const).map((leaf) => (
          <Leaf key={leaf} section={i} leaf={leaf} />
        ))}
      </group>
    ))}
  </group>
);
