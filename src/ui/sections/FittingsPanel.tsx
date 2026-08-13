import { APPLIANCES, NICHE_60_BRANDS, TEMP_OPTIONS, type TempK } from "../../catalog";
import { LIGHTING } from "../../data/lighting";
import { useKitchen } from "../../state/useKitchen";
import { Section } from "./Section";

export const FittingsPanel = () => {
  const circuits = useKitchen((s) => s.circuits);
  const setCircuitOn = useKitchen((s) => s.setCircuitOn);
  const setCircuitTemp = useKitchen((s) => s.setCircuitTemp);

  const oven = APPLIANCES["appliance-oven-600"];
  const dishwasher = APPLIANCES["appliance-dishwasher-600"];
  const fridge = APPLIANCES["appliance-fridge-600"];

  return (
    <>
      {LIGHTING.circuits.length > 0 && (
        <Section title="Ceiling fittings">
          <p className="hint">
            Emissive only — toggles change appearance, not room lighting.
          </p>
          {LIGHTING.circuits.map((c) => {
            const state = circuits[c.id] ?? { on: c.on, tempK: c.tempK };
            return (
              <div key={c.id} className="circuit">
                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={state.on}
                    onChange={(e) => setCircuitOn(c.id, e.target.checked)}
                  />
                  <span>{c.label}</span>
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
