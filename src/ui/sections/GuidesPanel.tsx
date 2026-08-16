import { useKitchen } from "../../state/useKitchen";
import { BuilderNotes } from "./BuilderNotes";
import { Section } from "./Section";

export const GuidesPanel = () => {
  const show = useKitchen((s) => s.show);
  const setShow = useKitchen((s) => s.setShow);
  const humanHeight = useKitchen((s) => s.humanHeight);
  const setHumanHeight = useKitchen((s) => s.setHumanHeight);

  return (
    <>
      <Section title="Overlays">
        {(
          [
            ["dimensions", "Dimensions"],
            ["clearances", "Walkway clearances"],
            ["cardinals", "N / E / S / W"],
            ["human", "Human figure"],
            ["furniture", "Furniture"],
            ["contactShadows", "Contact shadows"],
            ["bloom", "Bloom"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="toggle-row">
            <span>{label}</span>
            <input
              type="checkbox"
              checked={show[key]}
              onChange={(e) => setShow(key, e.target.checked)}
            />
          </label>
        ))}
      </Section>
      <Section title="Human height">
        <div className="row gap">
          <input
            type="range"
            min={1500}
            max={2000}
            step={10}
            value={humanHeight}
            onChange={(e) => setHumanHeight(Number(e.target.value))}
          />
          <span className="mono">{humanHeight} mm</span>
        </div>
      </Section>
      <BuilderNotes />
    </>
  );
};
