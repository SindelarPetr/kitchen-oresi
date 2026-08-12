import { Outlines } from "@react-three/drei";
import { Suspense } from "react";
import { APPLIANCES, CABINETS } from "../catalog";
import { useFinishMaterial } from "../materials/useFinishMaterial";
import { useInteriorMaterial } from "../materials/useInteriorMaterial";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import type { ResolvedModule } from "../layout/types";
import { Carcass } from "./parts/Carcass";
import {
  CornerCarcass,
  cornerReturnFront,
} from "./parts/CornerCarcass";
import { Front } from "./parts/Front";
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
  const finishId = useKitchen((s) => s.resolveFinish(module.id, kind));
  const cabinetInteriorId = useKitchen((s) => s.cabinetInterior);
  const drawerInteriorId = useKitchen((s) => s.drawerInterior);
  const selectedId = useKitchen((s) => s.selectedId);
  const select = useKitchen((s) => s.select);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const frontMaterial = useFinishMaterial(finishId);
  const interiorMaterial = useInteriorMaterial(cabinetInteriorId);
  const drawerMaterial = useInteriorMaterial(drawerInteriorId);
  const selected = selectedId === module.id;

  const cab = CABINETS[module.catalogId];
  const front = cab?.front ?? { type: "none" as const };
  const hinge = module.openable?.hingeSide ?? "left";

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
  const shelfHeightsMm = frontOnly
    ? undefined
    : ownsStack
      ? [
          Math.round(carcassHeight * 0.34),
          Math.round(carcassHeight * 0.66),
        ]
      : module.kind === "wall"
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
        (module.isCorner ? (
          <CornerCarcass
            width={module.size.width}
            depth={module.size.depth}
            height={carcassHeight}
            material={interiorMaterial}
            exteriorMaterial={frontMaterial}
            returnSide="start"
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
      {!frontOnly && (shelfHeightsMm || openShelves > 0) && (
        <Shelf
          width={module.size.width}
          depth={module.size.depth}
          height={carcassHeight}
          shelves={openShelves}
          atMm={shelfHeightsMm}
          material={interiorMaterial}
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
      <group position={[0, 0, mm(module.size.depth) / 2]}>
        <Front
          moduleId={module.id}
          width={module.size.width}
          height={module.size.height}
          depth={module.size.depth}
          front={front}
          material={frontMaterial}
          drawerMaterial={drawerMaterial}
          handleId="handleless"
          hinge={hinge}
          selected={selected}
          onSelect={() => select(module.id)}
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
          front={front}
          frontMaterial={frontMaterial}
          drawerMaterial={drawerMaterial}
          selected={selected}
          onSelect={() => select(module.id)}
        />
      )}
      {selected && (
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
  front,
  frontMaterial,
  drawerMaterial,
  selected,
  onSelect,
}: {
  moduleId: string;
  width: number;
  depth: number;
  height: number;
  returnLength: number;
  front: Extract<import("../catalog/cabinets").FrontSpec, { type: "drawers" }>;
  frontMaterial: ReturnType<typeof useFinishMaterial>;
  drawerMaterial: ReturnType<typeof useInteriorMaterial>;
  selected: boolean;
  onSelect: () => void;
}) => {
  const place = cornerReturnFront(width, depth, returnLength, "start");
  // Group origin = front plane; offset reveal as if from carcass centre
  return (
    <group
      position={[
        mm(place.position[0]),
        mm(place.position[1]),
        mm(place.position[2]),
      ]}
      rotation={[0, place.rotationY, 0]}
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
        handleId="handleless"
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
