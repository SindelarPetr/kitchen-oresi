import { APPLIANCES, CABINETS, COUNTERTOPS } from "../catalog";
import { useResolvedScene } from "../layout/useResolvedScene";
import type { ResolvedModule } from "../layout/types";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import { Appliance } from "../modules/Appliance";
import { Cabinet } from "../modules/Cabinet";
import { Hob } from "../modules/Hob";
import { Hood } from "../modules/Hood";
import { Sink } from "../modules/Sink";
import { FillerStrip } from "../modules/FillerStrip";
import { TallOvenColumn } from "../modules/TallOvenColumn";
import { Tap } from "../modules/Tap";

export const Modules = () => {
  const showWallUnits = useKitchen((s) => s.show.wallUnits);
  const countertopId = useKitchen((s) => s.countertop);
  const scene = useResolvedScene();

  return (
    <group>
      {scene.modules.map((mod) => {
        if (mod.kind === "wall" && !showWallUnits) return null;

        const isAppliance = Boolean(APPLIANCES[mod.catalogId]);
        const cab = CABINETS[mod.catalogId];
        const isOvenColumn =
          mod.catalogId === "tall-oven-600" ||
          Boolean(mod.fitted?.oven && mod.fitted?.microwave);
        const isFiller = mod.catalogId.startsWith("filler-");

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
            {mod.fitted?.oven && !mod.fitted?.microwave && (
              <OvenInHousing module={mod} ovenId={mod.fitted.oven} />
            )}
          </group>
        );
      })}
    </group>
  );
};

const OvenInHousing = ({
  module,
  ovenId,
}: {
  module: ResolvedModule;
  ovenId: string;
}) => {
  const def = APPLIANCES[ovenId];
  if (!def) return null;
  const ovenModule: ResolvedModule = {
    ...module,
    id: `${module.id}-oven`,
    catalogId: ovenId,
    kind: "appliance",
    size: def.size,
    position: [
      module.position[0],
      module.position[1] + 100,
      module.position[2],
    ],
    openable: def.openable,
  };
  return <Appliance module={ovenModule} />;
};
