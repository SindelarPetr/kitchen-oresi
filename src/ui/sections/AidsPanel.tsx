import { useKitchen } from "../../state/useKitchen";
import { requestScreenshot } from "../../aids/useScreenshot";
import { Section } from "./Section";

type Props = {
  compact?: boolean;
};

export const AidsPanel = ({ compact = false }: Props) => {
  const show = useKitchen((s) => s.show);
  const setShow = useKitchen((s) => s.setShow);
  const humanHeight = useKitchen((s) => s.humanHeight);
  const setHumanHeight = useKitchen((s) => s.setHumanHeight);
  const setOpenAll = useKitchen((s) => s.setOpenAll);

  if (compact) {
    return (
      <Section title="Aids">
        <button type="button" className="btn" onClick={() => requestScreenshot()}>
          Screenshot
        </button>
      </Section>
    );
  }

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
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="toggle-row">
            <input
              type="checkbox"
              checked={show[key]}
              onChange={(e) => setShow(key, e.target.checked)}
            />
            <span>{label}</span>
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
      <Section title="Doors & drawers">
        <div className="row gap">
          <button type="button" className="btn" onClick={() => setOpenAll(true)}>
            Open all
          </button>
          <button type="button" className="btn" onClick={() => setOpenAll(false)}>
            Close all
          </button>
        </div>
      </Section>
      <Section title="Export">
        <button type="button" className="btn" onClick={() => requestScreenshot()}>
          Screenshot
        </button>
      </Section>
    </>
  );
};
