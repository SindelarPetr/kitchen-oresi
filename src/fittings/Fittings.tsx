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
        // Keep emissive colour in 0–1; push HDR via emissiveIntensity for bloom.
        const glow = state.on ? def.emissiveBoost : 0;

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
              lightColor={rgb}
              lightIntensity={def.lightIntensity ?? 6}
              glowIntensity={glow}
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
              emissive={rgb}
              glowIntensity={glow}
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
            emissive={rgb}
            glowIntensity={glow}
            on={state.on}
          />
        );
      })}
    </group>
  );
};
