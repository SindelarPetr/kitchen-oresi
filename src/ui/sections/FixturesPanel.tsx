import {
  APPLIANCES,
  NICHE_60_BRANDS,
  SINKS,
  STUDIOS,
  TEMP_OPTIONS,
  sinkFitsCabinet,
  sinksForStudio,
  type TempK,
} from "../../catalog";
import { LIGHTING } from "../../data/lighting";
import { builderNotesForTopic } from "../../data/builderNotes";
import { useResolvedScene } from "../../layout/useResolvedScene";
import { useKitchen } from "../../state/useKitchen";
import { BuilderNotes } from "./BuilderNotes";
import { Section } from "./Section";
import { SwatchPicker } from "./SwatchPicker";

const studioLabelFor = (studio: string | undefined) =>
  studio && studio in STUDIOS ? STUDIOS[studio as keyof typeof STUDIOS].label : null;

export const FixturesPanel = () => {
  const preferredStudio = useKitchen((s) => s.preferredStudio);
  const sinkId = useKitchen((s) => s.sinkId);
  const setSinkId = useKitchen((s) => s.setSinkId);
  const circuits = useKitchen((s) => s.circuits);
  const setCircuitOn = useKitchen((s) => s.setCircuitOn);
  const setCircuitTemp = useKitchen((s) => s.setCircuitTemp);

  const scene = useResolvedScene();
  const sinkModule = scene.modules.find((m) => m.cutout === "sink");
  const sinkCabinetWidth = sinkModule?.size.width ?? 600;
  const sinks = sinksForStudio(preferredStudio);
  const studio = STUDIOS[preferredStudio];
  const activeSink = SINKS.find((s) => s.id === sinkId);
  const mixedSink = studioLabelFor(activeSink?.studio);

  const oven = APPLIANCES["appliance-oven-600"];
  const dishwasher = APPLIANCES["appliance-dishwasher-600"];
  const fridge = APPLIANCES["appliance-fridge-600"];

  return (
    <>
      <Section title="Sink">
        <p className="hint">
          Fits this layout&apos;s {sinkCabinetWidth} mm sink bay. Wider bowls
          stay listed but are disabled.
        </p>
        <SwatchPicker
          items={sinks.map((s) => {
            const fits = sinkFitsCabinet(s, sinkCabinetWidth);
            return {
              id: s.id,
              color: s.color,
              label: fits ? s.label : `${s.label} (needs ${s.minCabinetWidthMm} mm)`,
              disabled: !fits,
            };
          })}
          selected={sinkId}
          onSelect={(id) => setSinkId(id)}
        />
        <p className="hint">
          {activeSink?.label ?? sinkId}
          {mixedSink && mixedSink !== studio.label ? ` · ${mixedSink}` : ""}
        </p>
        <BuilderNotes bare notes={builderNotesForTopic("Sink")} />
      </Section>

      <Section title="Handles">
        <p className="hint selectable">
          J-pull (integrated) throughout — built-in channel on each door and
          drawer front.
        </p>
        <BuilderNotes bare notes={builderNotesForTopic("Handles")} />
      </Section>

      {LIGHTING.circuits.length > 0 && (
        <Section title="Lighting">
          <p className="hint">
            Under-cabinet LEDs light the worktop. Colour temperature changes
            both the strip and the light on the surface.
          </p>
          {LIGHTING.circuits.map((c) => {
            const state = circuits[c.id] ?? { on: c.on, tempK: c.tempK };
            return (
              <div key={c.id} className="circuit">
                <label className="toggle-row">
                  <span>{c.label}</span>
                  <input
                    type="checkbox"
                    checked={state.on}
                    onChange={(e) => setCircuitOn(c.id, e.target.checked)}
                  />
                </label>
                <div className="seg">
                  {TEMP_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={state.tempK === t ? "seg-btn active" : "seg-btn"}
                      onClick={() => setCircuitTemp(c.id, t as TempK)}
                    >
                      {t}K
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </Section>
      )}

      <Section title="Built-in appliances — 60 cm niche">
        <p className="hint">
          This kitchen uses European 60 cm housings (same niche as IKEA METOD).
          Compatible brands: {NICHE_60_BRANDS.join(", ")}.
        </p>
        <p className="hint">{oven.compatibilityNote}</p>
        <p className="hint">{dishwasher.compatibilityNote}</p>
        <p className="hint">{fridge.compatibilityNote}</p>
      </Section>
    </>
  );
};
