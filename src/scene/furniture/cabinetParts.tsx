import type { ReactNode, RefObject } from "react";
import type { Group, Material } from "three";
import { WARDROBE, type FurnitureId } from "../../model/furniture";
import { FRONT_GAP, PANEL, mm } from "../../model/units";
import { useKitchen } from "../../state/useKitchen";
import { CARCASS, FRONT } from "../kitchen/materials";
import { useOpenRotation } from "../useOpenAnimation";
import { BLACK_PLASTIC } from "./finishes";
import { SelectedOutline } from "./SelectedOutline";
import { softBox } from "./softBox";

/*
 * Parts of the built-in wardrobe and the hall cabinet. Both have the same
 * plinth, door height and handles.
 */

const { plinth, top, handle } = WARDROBE;
const DOOR = top - plinth;
/** Just short of square, so the handles of two neighbouring doors don't meet. */
const OPEN_ANGLE = (82 * Math.PI) / 180;

/** Box given by its middle in x, its lower edge and its back, mm. */
export const Board = ({
  x,
  y,
  z = 0,
  size: [w, h, d],
  material = CARCASS,
}: {
  x: number;
  y: number;
  z?: number;
  size: [number, number, number];
  material?: Material;
}) => (
  <mesh position={[mm(x), mm(y + h / 2), mm(z + d / 2)]} material={material}>
    <boxGeometry args={[mm(w), mm(h), mm(d)]} />
  </mesh>
);

const HANDLE_FROM = handle.middle - handle.length / 2 - plinth;
/** Rounded face of a handle; the door's face is at z = 0. */
const HANDLE_FACE = softBox({
  at: [-handle.width / 2, HANDLE_FROM, handle.depth - handle.face],
  size: [handle.width, handle.length, handle.face],
  radius: 2.4,
});

/** `edge`: x of the door's opening edge; `inwards` points to its hinges. */
const Handle = ({ edge, inwards }: { edge: number; inwards: number }) => (
  <>
    <Board
      x={edge - (inwards * handle.sheet) / 2}
      y={HANDLE_FROM + 3}
      z={-PANEL}
      size={[handle.sheet, handle.length - 6, PANEL + handle.depth - 2]}
      material={BLACK_PLASTIC}
    />
    <mesh
      geometry={HANDLE_FACE}
      material={BLACK_PLASTIC}
      position={[mm(edge + inwards * (handle.width / 2 - handle.sheet)), 0, 0]}
    />
  </>
);

/** Double click opens; the click itself bubbles up to select the whole piece. */
export const HingedDoor = ({
  id,
  piece,
  x,
  depth,
  width,
  side,
  glass,
}: {
  id: string;
  piece: FurnitureId;
  /** Where its hinges are. */
  x: number;
  /** Of the whole piece, with the doors. */
  depth: number;
  width: number;
  /** Hinges on the left (-1) or on the right (1). */
  side: -1 | 1;
  /** Glued on the door; gets the group that turns. */
  glass?: (door: RefObject<Group | null>) => ReactNode;
}) => {
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const ref = useOpenRotation(id, { axis: "y", angle: side * OPEN_ANGLE }, { withAll: false });
  // Turns on its front corner, as a hinge moves it: clear of the door next to it
  return (
    <group
      position={[mm(x), mm(plinth), mm(depth)]}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(id);
      }}
    >
      <group ref={ref}>
        <mesh position={[mm((-side * width) / 2), mm(DOOR / 2), mm(-PANEL / 2)]} material={FRONT}>
          <boxGeometry args={[mm(width - FRONT_GAP), mm(DOOR - FRONT_GAP), mm(PANEL)]} />
          <SelectedOutline id={piece} />
        </mesh>
        <Handle edge={-side * (width - FRONT_GAP / 2)} inwards={side} />
        {glass?.(ref)}
      </group>
    </group>
  );
};
