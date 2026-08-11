import { useKitchen } from "../../state/useKitchen";
import { goToPreset } from "../../views/CameraRig";
import { VIEW_PRESETS, type ViewPresetId } from "../../views/viewPresets";
import { Section } from "./Section";

export const ViewControls = () => {
  const show = useKitchen((s) => s.show);
  const setShow = useKitchen((s) => s.setShow);
  const presentation = useKitchen((s) => s.presentation);
  const setPresentation = useKitchen((s) => s.setPresentation);
  const autoOrbit = useKitchen((s) => s.autoOrbit);
  const setAutoOrbit = useKitchen((s) => s.setAutoOrbit);
  const cameraMode = useKitchen((s) => s.cameraMode);
  const setCameraMode = useKitchen((s) => s.setCameraMode);
  const setOpenAll = useKitchen((s) => s.setOpenAll);
  const resetToDefaults = useKitchen((s) => s.resetToDefaults);

  return (
    <>
      <Section title="Movement">
        <div className="chip-list">
          <button
            type="button"
            className={`chip${cameraMode === "orbit" ? " active" : ""}`}
            onClick={() => setCameraMode("orbit")}
          >
            Orbit
          </button>
          <button
            type="button"
            className={`chip${cameraMode === "walk" ? " active" : ""}`}
            onClick={() => setCameraMode("walk")}
          >
            Walk
          </button>
        </div>
        <p className="hint">
          {cameraMode === "walk"
            ? "First-person: look around and walk the room at eye height."
            : "Orbit: drag to rotate, scroll / pinch to move forward & back, right-drag / two-finger to pan."}
        </p>
      </Section>
      <Section title="Camera presets">
        <div className="chip-list">
          {(Object.keys(VIEW_PRESETS) as ViewPresetId[]).map((id) => (
            <button
              key={id}
              type="button"
              className="chip"
              onClick={() => goToPreset(id)}
              disabled={cameraMode === "walk"}
            >
              {VIEW_PRESETS[id].label}
            </button>
          ))}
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
      <Section title="Visibility">
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={show.ceiling}
            onChange={(e) => setShow("ceiling", e.target.checked)}
          />
          <span>Ceiling</span>
        </label>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={show.wallUnits}
            onChange={(e) => setShow("wallUnits", e.target.checked)}
          />
          <span>Wall units</span>
        </label>
      </Section>
      <Section title="Presentation">
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={presentation}
            onChange={(e) => setPresentation(e.target.checked)}
          />
          <span>Hide UI</span>
        </label>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={autoOrbit}
            onChange={(e) => setAutoOrbit(e.target.checked)}
          />
          <span>Auto-orbit</span>
        </label>
      </Section>
      <Section title="Settings">
        <button
          type="button"
          className="btn"
          onClick={() => resetToDefaults()}
        >
          Reset to defaults
        </button>
        <p className="hint">
          Restores finishes, countertop, backsplash, lighting, and view options.
        </p>
      </Section>
    </>
  );
};
