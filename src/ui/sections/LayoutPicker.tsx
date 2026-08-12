import { useKitchen } from "../../state/useKitchen";
import { LAYOUT_LIST } from "../../data/layouts";
import { Section } from "./Section";

export const LayoutPicker = () => {
  const layoutId = useKitchen((s) => s.layoutId);
  const setLayout = useKitchen((s) => s.setLayout);

  return (
    <Section title="Kitchen layout">
      <div className="layout-list">
        {LAYOUT_LIST.map((variant) => (
          <button
            key={variant.id}
            type="button"
            className={`layout-card${layoutId === variant.id ? " active" : ""}`}
            aria-pressed={layoutId === variant.id}
            onClick={() => setLayout(variant.id)}
          >
            <span className="layout-card-name">{variant.label}</span>
            <span className="layout-card-summary">{variant.summary}</span>
          </button>
        ))}
      </div>
      <p className="hint">
        Each layout keeps its own finishes and worktop. Lighting and view
        options are shared.
      </p>
    </Section>
  );
};
