import { LED_TEMPS, useKitchen } from "../../state/useKitchen";
import { Segmented } from "../Segmented";
import { Section } from "./Section";
import { Toggle } from "./Toggle";

const TEMPS = LED_TEMPS.map((k) => ({ id: k, label: `${k} K` }));

export const KitchenPanel = () => {
  const led = useKitchen((s) => s.led);
  const setLed = useKitchen((s) => s.setLed);
  const wallUnits = useKitchen((s) => s.show.wallUnits);
  const setShow = useKitchen((s) => s.setShow);
  const setOpenAll = useKitchen((s) => s.setOpenAll);

  return (
    <>
      <Section title="Doors and drawers">
        <div className="btn-pair">
          <button type="button" className="btn" onClick={() => setOpenAll(true)}>
            Open all
          </button>
          <button type="button" className="btn" onClick={() => setOpenAll(false)}>
            Close all
          </button>
        </div>
        <p className="hint">Double-click a door or drawer to open just that one.</p>
      </Section>
      <Section title="Worktop light">
        <Toggle label="LED strips" checked={led.on} onChange={(on) => setLed({ on })} />
        <Segmented
          label="Colour of the light"
          options={TEMPS}
          value={led.tempK}
          disabled={!led.on}
          onChange={(tempK) => setLed({ tempK })}
        />
      </Section>
      <Section title="Show">
        <Toggle
          label="Wall cabinets"
          checked={wallUnits}
          onChange={(on) => setShow("wallUnits", on)}
        />
      </Section>
    </>
  );
};
