import { LIGHTS } from "../catalog";
import { useResolvedScene } from "../layout/useResolvedScene";
import { useKitchen } from "../state/useKitchen";
import { mm } from "../units";
import { kelvinToRGB } from "./kelvin";
import { DownlightTrim } from "./DownlightTrim";
import { LedStrip } from "./LedStrip";
import { Pendant } from "./Pendant";

export const Fittings = () => {
  const circuits = useKitchen((s) => s.circuits);
  const showWallUnits = useKitchen((s) => s.show.wallUnits);
  const scene = useResolvedScene();

  return (
    <group>
      {scene.fittings.map((f) => {
        if (f.fitting === "led-strip" && !showWallUnits) return null;
        const state = circuits[f.circuitId] ?? { on: true, tempK: 4000 as const };
        const def = LIGHTS[f.fitting];
        const rgb = kelvinToRGB(state.tempK);
        const emissive = state.on
          ? ([
              rgb[0] * def.emissiveBoost,
              rgb[1] * def.emissiveBoost,
              rgb[2] * def.emissiveBoost,
            ] as [number, number, number])
          : ([0, 0, 0] as [number, number, number]);

        if (f.fitting === "led-strip") {
          return (
            <LedStrip
              key={f.id}
              position={[
                mm(f.position[0]),
                mm(f.position[1]),
                mm(f.position[2]),
              ]}
              rotationY={f.rotationY ?? 0}
              length={f.length ?? 600}
              depth={f.depth ?? 320}
              trimColor={def.trimColor}
              emissive={emissive}
              lightColor={rgb}
              lightIntensity={def.lightIntensity ?? 6}
              on={state.on}
            />
          );
        }

        if (f.fitting === "downlight-trim") {
          return (
            <DownlightTrim
              key={f.id}
              position={[
                mm(f.position[0]),
                mm(f.position[1]),
                mm(f.position[2]),
              ]}
              radius={def.radius}
              trimColor={def.trimColor}
              emissive={emissive}
              on={state.on}
            />
          );
        }

        return (
          <Pendant
            key={f.id}
            position={[mm(f.position[0]), mm(f.position[1]), mm(f.position[2])]}
            drop={f.drop ?? 1500}
            radius={def.radius}
            height={def.height ?? 120}
            trimColor={def.trimColor}
            emissive={emissive}
            on={state.on}
          />
        );
      })}
    </group>
  );
};
