import { useKitchen } from "../state/useKitchen";
import { useDevice } from "../platform/useDevice";
import { CABINETS, APPLIANCES } from "../catalog";
import { useResolvedScene } from "../layout/useResolvedScene";

export const SelectionHeader = () => {
  const selectedId = useKitchen((s) => s.selectedId);
  const open = useKitchen((s) => s.open);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const clearOverride = useKitchen((s) => s.clearOverride);
  const overrides = useKitchen((s) => s.overrides);
  const { isTouch } = useDevice();
  const scene = useResolvedScene();

  if (!selectedId) {
    return (
      <div className="selection-header">
        <strong>Kitchen planner</strong>
        <span className="muted">Click a cabinet to select</span>
      </div>
    );
  }

  const mod = scene.modules.find((m) => m.id === selectedId);
  const label =
    (mod &&
      (CABINETS[mod.catalogId]?.label ?? APPLIANCES[mod.catalogId]?.label)) ||
    selectedId;
  const isOpen = Boolean(open[selectedId] || open.__all);

  return (
    <div className="selection-header">
      <div>
        <strong>{label}</strong>
        <span className="muted mono">{selectedId}</span>
      </div>
      <div className="row gap">
        {(isTouch || true) && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => toggleOpen(selectedId)}
          >
            {isOpen ? "Close" : "Open"}
          </button>
        )}
        {overrides[selectedId] && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => clearOverride(selectedId)}
          >
            Reset finish
          </button>
        )}
      </div>
    </div>
  );
};
