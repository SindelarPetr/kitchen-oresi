import { TABLE_STYLES, TABLE_STYLE_IDS } from "../model/tables";
import { useKitchen } from "../state/useKitchen";

/** Switches between the dining tables being compared. */
export const TableChoice = () => {
  const table = useKitchen((s) => s.table);
  const setTable = useKitchen((s) => s.setTable);
  return (
    <div className="chip-list" role="group" aria-label="Dining table design">
      {TABLE_STYLE_IDS.map((id) => (
        <button
          key={id}
          type="button"
          className={id === table ? "chip active" : "chip"}
          aria-pressed={id === table}
          onClick={() => setTable(id)}
        >
          {TABLE_STYLES[id].label}
        </button>
      ))}
    </div>
  );
};
