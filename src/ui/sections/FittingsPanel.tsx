import { LIGHTING } from "../../data/lighting";
import { TEMP_OPTIONS, type TempK } from "../../catalog";
import { useKitchen } from "../../state/useKitchen";
import { Section } from "./Section";

export const FittingsPanel = () => {
  const circuits = useKitchen((s) => s.circuits);
  const setCircuitOn = useKitchen((s) => s.setCircuitOn);
  const setCircuitTemp = useKitchen((s) => s.setCircuitTemp);

  if (LIGHTING.circuits.length === 0) return null;

  return (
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
  );
};
