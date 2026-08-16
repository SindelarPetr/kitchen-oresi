import { useKitchen } from "../../state/useKitchen";
import { goToPreset } from "../../views/CameraRig";
import { VIEW_PRESETS, type ViewPresetId } from "../../views/viewPresets";
import { Section } from "./Section";

export const ViewPanel = () => {
  const show = useKitchen((s) => s.show);
  const setShow = useKitchen((s) => s.setShow);
  const presentation = useKitchen((s) => s.presentation);
  const setPresentation = useKitchen((s) => s.setPresentation);
  const autoOrbit = useKitchen((s) => s.autoOrbit);
  const setAutoOrbit = useKitchen((s) => s.setAutoOrbit);
  const cameraMode = useKitchen((s) => s.cameraMode);
  const setCameraMode = useKitchen((s) => s.setCameraMode);
  const displayMode = useKitchen((s) => s.displayMode);
  const setDisplayMode = useKitchen((s) => s.setDisplayMode);
  const setOpenAll = useKitchen((s) => s.setOpenAll);

  return (
    <>
      <Section title="Movement">
        <div className="chip-list">
          <button
            type="button"
            className={`chip${cameraMode === "orbit" && displayMode === "scene" ? " active" : ""}`}
            onClick={() => {
              setDisplayMode("scene");
              setCameraMode("orbit");
            }}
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
          <button
            type="button"
            className={`chip${displayMode === "plan" ? " active" : ""}`}
            onClick={() => setDisplayMode("plan")}
          >
            Floor plan
          </button>
        </div>
        <p className="hint">
          {displayMode === "plan"
            ? "2D plan: room footprint, windows, door, and dimensions in mm."
            : cameraMode === "walk"
              ? "First-person: look around and walk the room at eye height."
              : "Orbit: drag to rotate, scroll / pinch to move forward & back, right-drag / two-finger to pan. Click cabinets, drawers, shelves, or the worktop for sizes."}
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
              disabled={cameraMode === "walk" || displayMode === "plan"}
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
          <span>Ceiling</span>
          <input
            type="checkbox"
            checked={show.ceiling}
            onChange={(e) => setShow("ceiling", e.target.checked)}
          />
        </label>
        <label className="toggle-row">
          <span>Wall units</span>
          <input
            type="checkbox"
            checked={show.wallUnits}
            onChange={(e) => setShow("wallUnits", e.target.checked)}
          />
        </label>
      </Section>
      <Section title="Presentation">
        <label className="toggle-row">
          <span>Hide UI</span>
          <input
            type="checkbox"
            checked={presentation}
            onChange={(e) => setPresentation(e.target.checked)}
          />
        </label>
        <label className="toggle-row">
          <span>Auto-orbit</span>
          <input
            type="checkbox"
            checked={autoOrbit}
            onChange={(e) => setAutoOrbit(e.target.checked)}
          />
        </label>
      </Section>
    </>
  );
};
