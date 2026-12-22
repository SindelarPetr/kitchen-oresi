import { goToPreset } from "../../scene/camera/goToPreset";
import { VIEW_PRESETS, VIEW_PRESET_GROUPS } from "../../scene/camera/viewPresets";
import { useKitchen, type ShowState } from "../../state/useKitchen";
import { TableChoice } from "../TableChoice";
import { WallHeightControl } from "../WallHeightControl";
import { Section } from "./Section";
import { Toggle } from "./Toggle";

const SHOWN: Array<[keyof ShowState, string]> = [
  ["furniture", "Furniture"],
  ["roomLabels", "Room names"],
  ["cardinals", "Compass"],
  ["dimensions", "Dimensions"],
  ["clearances", "Walkway widths"],
  ["contactShadows", "Realistic light"],
  ["bloom", "Glow"],
];

export const ViewPanel = () => {
  const show = useKitchen((s) => s.show);
  const setShow = useKitchen((s) => s.setShow);
  const setPresentation = useKitchen((s) => s.setPresentation);
  const autoOrbit = useKitchen((s) => s.autoOrbit);
  const setAutoOrbit = useKitchen((s) => s.setAutoOrbit);

  return (
    <>
      <Section title="Walls">
        <WallHeightControl />
        <Toggle label="Ceiling" checked={show.ceiling} onChange={(on) => setShow("ceiling", on)} />
      </Section>
      {VIEW_PRESET_GROUPS.map(({ title, ids }) => (
        <Section key={title} title={title}>
          <div className="chip-list">
            {ids.map((id) => (
              <button key={id} type="button" className="chip" onClick={() => goToPreset(id)}>
                {VIEW_PRESETS[id].label}
              </button>
            ))}
          </div>
        </Section>
      ))}
      <Section title="Try a dining table">
        <TableChoice />
      </Section>
      <Section title="Show">
        {SHOWN.map(([key, label]) => (
          <Toggle key={key} label={label} checked={show[key]} onChange={(on) => setShow(key, on)} />
        ))}
      </Section>
      <Section title="Presentation">
        <Toggle label="Turn around slowly" checked={autoOrbit} onChange={setAutoOrbit} />
        <button type="button" className="btn" onClick={() => setPresentation(true)}>
          Full screen without menus
        </button>
      </Section>
    </>
  );
};
