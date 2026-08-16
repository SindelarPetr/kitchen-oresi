import { useKitchen } from "../../state/useKitchen";
import { LAYOUT_LIST } from "../../data/layouts";
import { Section } from "./Section";

export const LayoutPanel = () => {
  const layoutId = useKitchen((s) => s.layoutId);

  const active = LAYOUT_LIST.find((v) => v.id === layoutId) ?? LAYOUT_LIST[0];

  return (
    <Section title="Kitchen layout">
      <div className="layout-list">
        <div className="layout-card active" aria-current="true">
          <span className="layout-card-name">{active.label}</span>
          <span className="layout-card-summary">{active.summary}</span>
        </div>
      </div>
      <p className="hint">
        Single-column is the active layout. Other arrangements are archived.
      </p>
    </Section>
  );
};
