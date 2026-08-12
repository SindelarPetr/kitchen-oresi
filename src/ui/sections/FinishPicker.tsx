import {
  BACKSPLASHES,
  COLLECTION_FINISHES,
  COUNTERTOPS,
  DOLTI_FINISHES,
  INTERIORS,
  type BacksplashId,
  type CountertopId,
  type FinishId,
  type InteriorId,
} from "../../catalog";
import { useKitchen } from "../../state/useKitchen";
import { useResolvedScene } from "../../layout/useResolvedScene";
import { FinishSwatch } from "./FinishSwatch";
import { Section } from "./Section";
import { useState } from "react";

type FinishTab = "dolti" | "collection";

const INTERIOR_LIST = Object.values(INTERIORS) as (typeof INTERIORS)[InteriorId][];

export const FinishPicker = () => {
  const [tab, setTab] = useState<FinishTab>("collection");
  const groupFinish = useKitchen((s) => s.groupFinish);
  const selectedId = useKitchen((s) => s.selectedId);
  const overrides = useKitchen((s) => s.overrides);
  const applyFinish = useKitchen((s) => s.applyFinish);
  const setGroupFinish = useKitchen((s) => s.setGroupFinish);
  const clearOverride = useKitchen((s) => s.clearOverride);
  const cabinetInterior = useKitchen((s) => s.cabinetInterior);
  const setCabinetInterior = useKitchen((s) => s.setCabinetInterior);
  const drawerInterior = useKitchen((s) => s.drawerInterior);
  const setDrawerInterior = useKitchen((s) => s.setDrawerInterior);
  const countertop = useKitchen((s) => s.countertop);
  const setCountertop = useKitchen((s) => s.setCountertop);
  const backsplash = useKitchen((s) => s.backsplash);
  const setBacksplash = useKitchen((s) => s.setBacksplash);
  const sinkMount = useKitchen((s) => s.sinkMount);
  const setSinkMount = useKitchen((s) => s.setSinkMount);

  const scene = useResolvedScene();
  const selected = scene.modules.find((m) => m.id === selectedId);
  const finishKind = (() => {
    if (!selected) return "base" as const;
    if (selected.kind === "tall") return "tall" as const;
    if (selected.kind === "wall") {
      // Deep ceiling cabinets (560) vs shallow mid-uppers (320)
      return selected.size.depth > 400 ? ("top" as const) : ("wall" as const);
    }
    return "base" as const;
  })();
  const activeFinish: FinishId = selectedId
    ? (overrides[selectedId] ?? groupFinish[finishKind])
    : groupFinish.base;

  const finishes = tab === "dolti" ? DOLTI_FINISHES : COLLECTION_FINISHES;

  return (
    <>
      <Section title="Cabinet finish (Oresi)">
        <p className="hint">
          Dolti &amp; Dolti Collection decors from{" "}
          <a
            href="https://oresi.cz/vzorniky/"
            target="_blank"
            rel="noreferrer"
          >
            oresi.cz/vzorniky
          </a>
        </p>
        <div className="seg">
          <button
            type="button"
            className={tab === "dolti" ? "seg-btn active" : "seg-btn"}
            onClick={() => setTab("dolti")}
          >
            Dolti
          </button>
          <button
            type="button"
            className={tab === "collection" ? "seg-btn active" : "seg-btn"}
            onClick={() => setTab("collection")}
          >
            Collection
          </button>
        </div>
        <div className="swatch-grid swatch-grid--dense">
          {finishes.map((f) => (
            <FinishSwatch
              key={f.id}
              color={f.color}
              image={f.map}
              label={f.label}
              selected={activeFinish === f.id}
              onClick={() => applyFinish(f.id)}
            />
          ))}
        </div>
        <p className="hint">
          {selectedId
            ? `Selected: ${finishes.find((f) => f.id === activeFinish)?.label ?? activeFinish}`
            : `Active: ${COLLECTION_FINISHES.concat(DOLTI_FINISHES).find((f) => f.id === activeFinish)?.label ?? activeFinish}`}
        </p>
        {selectedId && overrides[selectedId] && (
          <button
            type="button"
            className="btn"
            onClick={() => clearOverride(selectedId)}
          >
            Reset to group
          </button>
        )}
        <div className="row gap">
          {(
            [
              ["base", "base"],
              ["wall", "wall"],
              ["top", "top"],
              ["tall", "tall"],
            ] as const
          ).map(([kind, label]) => (
            <button
              key={kind}
              type="button"
              className="btn btn-sm"
              onClick={() => setGroupFinish(kind, activeFinish)}
            >
              Set {label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Inside of cabinets">
        <p className="hint">
          Base carcass insides use the first colour. Upper cabinets, shelf
          planks are light gray. Drawer trays and back panels use the second
          colour.
        </p>
        <p className="hint" style={{ marginBottom: 4 }}>
          Cabinet interior
        </p>
        <div className="swatch-grid swatch-grid--dense">
          {INTERIOR_LIST.map((c) => (
            <FinishSwatch
              key={c.id}
              color={c.color}
              label={c.label}
              selected={cabinetInterior === c.id}
              onClick={() => setCabinetInterior(c.id)}
            />
          ))}
        </div>
        <p className="hint">{INTERIORS[cabinetInterior]?.label}</p>
        <p className="hint" style={{ marginTop: 10, marginBottom: 4 }}>
          Drawer interiors / back panels
        </p>
        <div className="swatch-grid swatch-grid--dense">
          {INTERIOR_LIST.map((c) => (
            <FinishSwatch
              key={`drawer-${c.id}`}
              color={c.color}
              label={c.label}
              selected={drawerInterior === c.id}
              onClick={() => setDrawerInterior(c.id)}
            />
          ))}
        </div>
        <p className="hint">{INTERIORS[drawerInterior]?.label}</p>
      </Section>

      <Section title="Countertop — 2 cm compact laminate">
        <p className="hint">Oresi worktop decors · all 20 mm thick</p>
        <div className="swatch-grid swatch-grid--dense">
          {(Object.values(COUNTERTOPS) as (typeof COUNTERTOPS)[CountertopId][]).map(
            (c) => (
              <FinishSwatch
                key={c.id}
                color={c.color}
                image={c.map}
                label={c.label}
                selected={countertop === c.id}
                onClick={() => setCountertop(c.id)}
              />
            ),
          )}
        </div>
        <p className="hint">{COUNTERTOPS[countertop]?.label}</p>
        <div className="seg" style={{ marginTop: 8 }}>
          <button
            type="button"
            className={sinkMount === "under" ? "seg-btn active" : "seg-btn"}
            onClick={() => setSinkMount("under")}
          >
            Undermount sink
          </button>
          <button
            type="button"
            className={sinkMount === "over" ? "seg-btn active" : "seg-btn"}
            onClick={() => setSinkMount("over")}
          >
            Overmount sink
          </button>
        </div>
      </Section>

      <Section title="Backsplash / back wall">
        <p className="hint">Same compact-laminate decor set as the worktop</p>
        <div className="swatch-grid swatch-grid--dense">
          {(
            Object.values(BACKSPLASHES) as (typeof BACKSPLASHES)[BacksplashId][]
          ).map((c) => (
            <FinishSwatch
              key={c.id}
              color={c.color}
              image={c.map}
              label={c.label}
              selected={backsplash === c.id}
              onClick={() => setBacksplash(c.id)}
            />
          ))}
        </div>
        <p className="hint">{BACKSPLASHES[backsplash]?.label}</p>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setBacksplash(countertop)}
        >
          Match countertop
        </button>
      </Section>

      <Section title="Handles">
        <p className="hint">
          Handleless throughout — doors and drawers use a horizontal pull groove.
        </p>
      </Section>
    </>
  );
};
