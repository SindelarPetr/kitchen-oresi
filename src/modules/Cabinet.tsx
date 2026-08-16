import { Outlines } from "@react-three/drei";
import { Suspense } from "react";
import { APPLIANCES, CABINETS } from "../catalog";
import { useFinishMaterial } from "../materials/useFinishMaterial";
import { useInteriorMaterial } from "../materials/useInteriorMaterial";
import { useKitchen } from "../state/useKitchen";
import { CORNER_DOOR_POST, mm } from "../units";
import type { ResolvedModule } from "../layout/types";
import { Carcass } from "./parts/Carcass";
import {
  CornerCarcass,
  cornerReturnFront,
} from "./parts/CornerCarcass";
import { Front } from "./parts/Front";
import { OpenCornerCarcass } from "./parts/OpenCornerCarcass";
import { RevealBacking } from "./parts/RevealBacking";
import { Shelf } from "./parts/Shelf";

type Props = {
  module: ResolvedModule;
};

/** Shallow mid-wall → `wall`; deep ceiling tops (560) → `top`. */
const finishGroupFor = (
  module: ResolvedModule,
): "base" | "wall" | "tall" | "top" => {
  if (module.kind === "tall") return "tall";
  if (module.kind === "wall") {
    return module.size.depth > 400 ? "top" : "wall";
  }
  return "base";
};

const CabinetBody = ({ module }: Props) => {
  const kind = finishGroupFor(module);
  const groupFinishId = useKitchen((s) => s.resolveFinish(module.id, kind));
  const finishId = module.finishId ?? groupFinishId;
  const cabinetInteriorId = useKitchen((s) => s.cabinetInterior);
  const drawerInteriorId = useKitchen((s) => s.drawerInterior);
  const selectedId = useKitchen((s) => s.selectedId);
  const select = useKitchen((s) => s.select);
  const setInspect = useKitchen((s) => s.setInspect);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const frontMaterial = useFinishMaterial(finishId);
  const groupInterior = useInteriorMaterial(cabinetInteriorId);
  const drawerMaterial = useInteriorMaterial(drawerInteriorId);
  // Accent open units (e.g. wood corner shelf): same finish inside and out
  const interiorMaterial = module.finishId ? frontMaterial : groupInterior;
  const selected = selectedId === module.id;
  const handleId = useKitchen((s) => s.handle);
  const pullEdge =
    module.kind === "wall" ||
    module.kind === "tall" ||
    module.row === "upper"
      ? ("bottom" as const)
      : ("top" as const);
  // Ceiling-row tops: flush fronts, press-to-open (no J-groove)
  const jPull = module.row !== "top";

  const cab = CABINETS[module.catalogId];
  const front =
    cab?.front ??
    (module.kind === "base"
      ? ({ type: "drawers", splits: [1, 1] } as const)
      : ({ type: "none" } as const));
  const hinge = module.openable?.hingeSide ?? "left";
  const returnSide = cab?.cornerReturnSide ?? "start";
  const baseCornerPost =
    module.isCorner && cab?.cornerReturn && front.type === "drawers"
      ? CORNER_DOOR_POST
      : 0;
  let mainFrontWidth = module.size.width;
  let mainFrontX = 0;
  // Dual-face L: north drawers stop at the inner seam (past the corner
  // square), not at the wall end, so a finished post can sit in the notch.
  if (baseCornerPost > 0) {
    const post = baseCornerPost;
    const blind = module.size.depth;
    const usable = module.size.width - blind - post;
    const towardFree = returnSide === "start" ? 1 : -1;
    if (usable >= 200) {
      mainFrontWidth = usable;
      mainFrontX = towardFree * (blind + post) / 2;
    } else {
      mainFrontWidth -= post;
      mainFrontX = towardFree * (post / 2);
    }
  } else if (module.cornerDoorPost) {
    // Wall stacks meeting at the L: give up the end strip to the corner post
    // so the two runs' fronts stay flush with its arms.
    mainFrontWidth = Math.max(module.size.width - CORNER_DOOR_POST, 100);
    const towardFree = module.cornerDoorPost === "end" ? -1 : 1;
    mainFrontX = towardFree * (module.size.width - mainFrontWidth) / 2;
  }
  const returnSelected = selectedId === `${module.id}-return`;
  // Top strip of a stacked pair: door only — carcass owned by the mid unit
  const frontOnly = Boolean(module.carcassOpenBottom);
  const ownsStack = Boolean(module.stackExtraHeight);
  const carcassHeight =
    module.size.height + (module.stackExtraHeight ?? 0);

  const skipCarcassTop =
    module.cutout === "sink" || module.cutout === "hob";
  // Hood is only 600 under a wider wall unit — keep the rest of the bottom
  const hoodDef = module.fitted?.hood
    ? APPLIANCES[module.fitted.hood]
    : undefined;
  const hoodWidth = Math.min(hoodDef?.size.width ?? 0, module.size.width);
  const bottomOpening =
    hoodWidth > 0
      ? {
          width: hoodWidth,
          // Match Hood.tsx — right-aligned over the hob
          centerX: (module.size.width - hoodWidth) / 2,
        }
      : undefined;

  const openShelves = front.type === "open" ? front.shelves : 0;
  const openCorner = Boolean(module.isCorner && openShelves > 0);
  // Mid planks only on shallow mid-wall uppers (and stacked cavities).
  // Deep tops / ceiling row stay hollow — no centre shelf.
  const shelfHeightsMm =
    openShelves > 0 || frontOnly || openCorner
      ? undefined
      : ownsStack
        ? [
            Math.round(carcassHeight * 0.34),
            Math.round(carcassHeight * 0.66),
          ]
        : module.kind === "wall" &&
            module.row !== "top" &&
            module.size.depth <= 400
          ? [Math.round(module.size.height * 0.5)]
          : undefined;

  return (
    <group
      position={[
        mm(module.position[0]),
        mm(module.position[1]),
        mm(module.position[2]),
      ]}
      rotation={[0, module.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        select(module.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleOpen(module.id);
      }}
    >
      {!frontOnly &&
        (openCorner ? (
          <OpenCornerCarcass
            width={module.size.width}
            depth={module.size.depth}
            height={carcassHeight}
            material={interiorMaterial}
            exteriorMaterial={frontMaterial}
            returnSide={returnSide}
            returnLength={cab?.cornerReturn}
            shelfCount={openShelves}
          />
        ) : module.isCorner ? (
          <CornerCarcass
            width={module.size.width}
            depth={module.size.depth}
            height={carcassHeight}
            material={interiorMaterial}
            exteriorMaterial={frontMaterial}
            returnSide={returnSide}
            returnLength={cab?.cornerReturn}
          />
        ) : (
          <Carcass
            width={module.size.width}
            depth={module.size.depth}
            height={carcassHeight}
            material={interiorMaterial}
            exteriorMaterial={frontMaterial}
            openTop={skipCarcassTop}
            bottomOpening={bottomOpening}
          />
        ))}
      {!frontOnly && !openCorner && (shelfHeightsMm || openShelves > 0) && (
        <Shelf
          width={module.size.width}
          depth={module.size.depth}
          height={carcassHeight}
          shelves={openShelves}
          atMm={shelfHeightsMm}
          material={interiorMaterial}
          moduleId={module.id}
          onInspectShelf={(index) =>
            setInspect({ kind: "shelf", moduleId: module.id, index })
          }
        />
      )}
      {!frontOnly && front.type !== "open" && front.type !== "none" && (
        <RevealBacking
          width={module.size.width}
          height={carcassHeight}
          depth={module.size.depth}
          crossAtMm={ownsStack ? [module.size.height] : undefined}
          material={kind === "wall" ? interiorMaterial : drawerMaterial}
        />
      )}
      <group position={[mm(mainFrontX), 0, mm(module.size.depth) / 2]}>
        <Front
          moduleId={module.id}
          width={mainFrontWidth}
          height={module.size.height}
          depth={module.size.depth}
          front={front}
          material={frontMaterial}
          drawerMaterial={drawerMaterial}
          handleId={handleId}
          pullEdge={pullEdge}
          jPull={jPull}
          hinge={hinge}
          selected={selected}
          onSelect={() => select(module.id)}
          onInspectDrawer={(drawerIndex) =>
            setInspect({
              kind: "drawer",
              moduleId: module.id,
              drawerIndex,
            })
          }
          onToggleOpen={() => toggleOpen(module.id)}
        />
      </group>
      {/* Longer L-return face — drawers into the room (west elevation) */}
      {module.isCorner && cab?.cornerReturn && front.type === "drawers" && (
        <CornerReturnDrawers
          moduleId={module.id}
          width={module.size.width}
          depth={module.size.depth}
          height={module.size.height}
          returnLength={cab.cornerReturn}
          returnSide={returnSide}
          front={front}
          frontMaterial={frontMaterial}
          drawerMaterial={drawerMaterial}
          handleId={handleId}
          selected={returnSelected}
          onSelect={() => select(`${module.id}-return`)}
        />
      )}
      {selected && !returnSelected && (
        <mesh position={[0, mm(module.size.height) / 2, 0]} visible={false}>
          <boxGeometry
            args={[
              mm(module.size.width),
              mm(module.size.height),
              mm(module.size.depth),
            ]}
          />
          <Outlines thickness={1.5} color="#4ea1ff" />
        </mesh>
      )}
    </group>
  );
};

const CornerReturnDrawers = ({
  moduleId,
  width,
  depth,
  height,
  returnLength,
  returnSide,
  front,
  frontMaterial,
  drawerMaterial,
  handleId,
  selected,
  onSelect,
}: {
  moduleId: string;
  width: number;
  depth: number;
  height: number;
  returnLength: number;
  returnSide: "start" | "end";
  front: Extract<import("../catalog/cabinets").FrontSpec, { type: "drawers" }>;
  frontMaterial: ReturnType<typeof useFinishMaterial>;
  drawerMaterial: ReturnType<typeof useInteriorMaterial>;
  handleId: import("../catalog").HandleId;
  selected: boolean;
  onSelect: () => void;
}) => {
  const place = cornerReturnFront(
    width,
    depth,
    returnLength,
    returnSide,
    CORNER_DOOR_POST,
  );
  // Group origin = front plane; offset reveal as if from carcass centre
  return (
    <group
      position={[
        mm(place.position[0]),
        mm(place.position[1]),
        mm(place.position[2]),
      ]}
      rotation={[0, place.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <group position={[0, 0, -mm(place.depth) / 2]}>
        <RevealBacking
          width={place.width}
          height={height}
          depth={place.depth}
          material={drawerMaterial}
        />
      </group>
      <Front
        moduleId={`${moduleId}-return`}
        width={place.width}
        height={height}
        depth={place.depth}
        front={front}
        material={frontMaterial}
        drawerMaterial={drawerMaterial}
        handleId={handleId}
        pullEdge="top"
        selected={selected}
        onSelect={onSelect}
      />
    </group>
  );
};

export const Cabinet = ({ module }: Props) => (
  <Suspense fallback={null}>
    <CabinetBody module={module} />
  </Suspense>
);
