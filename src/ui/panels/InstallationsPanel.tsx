import {
  CABLE_RESERVE,
  DRILLING_RULES,
  INSTALL_KINDS,
  INSTALL_POINTS,
  KITCHEN_CIRCUITS,
  installSelection,
  type InstallKind,
} from "../../model/installations";
import { PlanSymbol } from "../../plan/PlanSymbols";
import { useKitchen } from "../../state/useKitchen";
import { Section } from "./Section";
import { Toggle } from "./Toggle";

const KINDS = Object.keys(INSTALL_KINDS) as InstallKind[];

export const InstallationsPanel = () => {
  const show = useKitchen((s) => s.show.installations);
  const setShow = useKitchen((s) => s.setShow);
  const select = useKitchen((s) => s.select);
  const selectedId = useKitchen((s) => s.selectedId);

  const pick = (id: string) => {
    setShow("installations", true);
    select(installSelection(id));
  };

  return (
    <>
      <Section title="Installation plan">
        <Toggle
          label="Show in 3D and in the floor plan"
          checked={show}
          onChange={(on) => setShow("installations", on)}
        />
      </Section>
      <Section title="Kitchen circuits">
        <ul className="item-list">
          {KITCHEN_CIRCUITS.map((c) => (
            <li key={c.id} className="circuit-row">
              <span className="circuit-number" style={{ borderColor: c.color }}>
                {c.id}
              </span>
              <span className="circuit-text">
                <strong>{c.label}</strong>
                {c.ends.map((end) => (
                  <span key={end.label} className="muted">
                    {end.label}: about {(end.cable / 1000).toFixed(1)} m of cable
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className="hint">
          Every circuit has about {CABLE_RESERVE / 1000} m of cable at the point where it leaves the
          wall. The lengths are estimates along the walls, without slack.
        </p>
        <button type="button" className="btn btn-sm" onClick={() => pick("kitchen-feed")}>
          Show the cable routes in 3D
        </button>
      </Section>
      {KINDS.map((kind) => (
        <Section key={kind} title={INSTALL_KINDS[kind].label}>
          <ul className="item-list">
            {INSTALL_POINTS.filter((p) => p.kind === kind).map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="item-btn"
                  aria-pressed={selectedId === installSelection(p.id)}
                  onClick={() => pick(p.id)}
                >
                  <svg width={18} height={18} viewBox="-9 -9 18 18" aria-hidden="true">
                    <PlanSymbol kind={kind} x={0} y={0} r={8} />
                  </svg>
                  <span>{p.label}</span>
                  {p.y !== undefined && <span className="muted mono">{p.y} mm</span>}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      ))}
      <Section title="Drilling and new sockets">
        <ul className="rule-list">
          {DRILLING_RULES.map((rule) => (
            <li key={rule} className="hint selectable">
              {rule}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
};
