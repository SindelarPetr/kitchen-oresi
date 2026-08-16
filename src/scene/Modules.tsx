import { APPLIANCES, CABINETS, COUNTERTOPS } from "../catalog";
import { useResolvedScene } from "../layout/useResolvedScene";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import { Appliance } from "../modules/Appliance";
import { BaseApplianceHousing } from "../modules/BaseApplianceHousing";
import { Cabinet } from "../modules/Cabinet";
import { Hob } from "../modules/Hob";
import { Hood } from "../modules/Hood";
import { Sink } from "../modules/Sink";
import { FillerStrip } from "../modules/FillerStrip";
import { TallOvenColumn } from "../modules/TallOvenColumn";
import { Tap } from "../modules/Tap";
import { WallLCornerPost } from "../modules/WallLCornerPost";

export const Modules = () => {
  const showWallUnits = useKitchen((s) => s.show.wallUnits);
  const countertopId = useKitchen((s) => s.countertop);
  const scene = useResolvedScene();

  return (
    <group>
      <WallLCornerPost />
      {scene.modules.map((mod) => {
        if (mod.kind === "wall" && !showWallUnits) return null;

        const isAppliance = Boolean(APPLIANCES[mod.catalogId]);
        const cab = CABINETS[mod.catalogId];
        const isOvenColumn =
          mod.catalogId === "tall-oven-600" ||
          Boolean(mod.fitted?.oven && mod.fitted?.microwave);
        const isFiller = mod.catalogId.startsWith("filler-");
        // Single built-in in a housing cabinet (both together = oven column)
        const builtIn = isOvenColumn
          ? null
          : mod.fitted?.oven
            ? { id: mod.fitted.oven, kind: "oven" as const }
            : mod.fitted?.microwave
              ? { id: mod.fitted.microwave, kind: "microwave" as const }
              : null;

        return (
          <group key={mod.id}>
            {isFiller ? (
              <FillerStrip module={mod} />
            ) : isOvenColumn ? (
              <TallOvenColumn module={mod} />
            ) : isAppliance ? (
              <Appliance module={mod} />
            ) : (
              <Cabinet module={mod} />
            )}
            {(mod.fitted?.sink ||
              mod.fitted?.hob ||
              mod.fitted?.hood ||
              mod.fitted?.tap) && (
              <group
                position={[
                  mm(mod.position[0]),
                  mm(mod.position[1]),
                  mm(mod.position[2]),
                ]}
                rotation={[0, mod.rotationY, 0]}
              >
                {mod.fitted?.sink && (
                  <>
                    <Sink module={mod} sinkId={mod.fitted.sink} />
                    {mod.fitted.tap && (
                      <Tap
                        tapId={mod.fitted.tap}
                        cabinetDepth={mod.size.depth}
                        counterTopY={
                          mm(mod.size.height) +
                          mm(COUNTERTOPS[countertopId]?.thickness ?? 20)
                        }
                      />
                    )}
                  </>
                )}
                {mod.fitted?.hob && <Hob module={mod} hobId={mod.fitted.hob} />}
                {mod.fitted?.hood && cab && (
                  <Hood module={mod} hoodId={mod.fitted.hood} />
                )}
              </group>
            )}
            {builtIn && cab && (
              <BaseApplianceHousing
                module={mod}
                applianceId={builtIn.id}
                kind={builtIn.kind}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};
