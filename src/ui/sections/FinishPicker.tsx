import { useEffect, useState } from "react";
import {
  BACKSPLASHES,
  COUNTERTOPS,
  FINISHES,
  INTERIORS,
  SINKS,
  STUDIO_IDS,
  STUDIOS,
  countertopsForStudio,
  finishesForFamily,
  sinkFitsCabinet,
  sinksForStudio,
  type FinishId,
  type InteriorId,
} from "../../catalog";
import { useKitchen } from "../../state/useKitchen";
import { useResolvedScene } from "../../layout/useResolvedScene";
import { FinishSwatch } from "./FinishSwatch";
import { Section } from "./Section";

const INTERIOR_LIST = Object.values(INTERIORS) as (typeof INTERIORS)[InteriorId][];

const studioLabelFor = (studio: string | undefined) =>
  studio && studio in STUDIOS ? STUDIOS[studio as keyof typeof STUDIOS].label : null;

export const FinishPicker = () => {
  const preferredStudio = useKitchen((s) => s.preferredStudio);
  const setPreferredStudio = useKitchen((s) => s.setPreferredStudio);
  const [family, setFamily] = useState(
    STUDIOS[preferredStudio].families[0]?.id ?? "collection",
  );

  useEffect(() => {
    const families = STUDIOS[preferredStudio].families;
    if (!families.some((f) => f.id === family)) {
      setFamily(families[0].id);
    }
  }, [preferredStudio, family]);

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
  const sinkId = useKitchen((s) => s.sinkId);
  const setSinkId = useKitchen((s) => s.setSinkId);

  const scene = useResolvedScene();
  const selected = scene.modules.find((m) => m.id === selectedId);
  const finishKind = (() => {
    if (!selected) return "base" as const;
    if (selected.kind === "tall") return "tall" as const;
    if (selected.kind === "wall") {
      return selected.size.depth > 400 ? ("top" as const) : ("wall" as const);
    }
    return "base" as const;
  })();
  const activeFinish: FinishId = selectedId
    ? (overrides[selectedId] ?? groupFinish[finishKind])
    : groupFinish.base;

  const studio = STUDIOS[preferredStudio];
  const finishes = finishesForFamily(preferredStudio, family);
  const tops = countertopsForStudio(preferredStudio);
  const sinkModule = scene.modules.find((m) => m.cutout === "sink");
  const sinkCabinetWidth = sinkModule?.size.width ?? 600;
  const sinks = sinksForStudio(preferredStudio);

  const ct = COUNTERTOPS[countertop];
  const activeDoor = FINISHES[activeFinish];
  const activeSink = SINKS.find((s) => s.id === sinkId);
  const mixedDoor = studioLabelFor(activeDoor?.studio);
  const mixedTop = studioLabelFor(ct?.studio);
  const mixedSink = studioLabelFor(activeSink?.studio);
  const mixedSplash = studioLabelFor(BACKSPLASHES[backsplash]?.studio);

  const thicknessHint = ct?.nominalThickness
    ? `Layout thickness 20 mm (IKEA ${ct.nominalThickness} mm in store)`
    : "Layout thickness 20 mm so wall cabinets stay aligned";

  return (
    <>
      {STUDIO_IDS.length > 1 && (
        <Section
          title="Kitchen studio"
          action={
            <div className="seg seg--compact">
              {STUDIO_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={preferredStudio === id ? "seg-btn active" : "seg-btn"}
                  onClick={() => setPreferredStudio(id)}
                >
                  {STUDIOS[id].label}
                </button>
              ))}
            </div>
          }
        >
          <p className="hint">
            Showing {studio.label} only. Switch studio to browse the other
            catalog.
          </p>
        </Section>
      )}

      <Section
        title="Cabinet finish"
        action={
          <div className="seg seg--compact seg--wrap">
            {studio.families.map((f) => (
              <button
                key={f.id}
                type="button"
                className={family === f.id ? "seg-btn active" : "seg-btn"}
                onClick={() => setFamily(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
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
          {selectedId ? "Selected" : "Active"}: {activeDoor?.label ?? activeFinish}
          {mixedDoor && mixedDoor !== studio.label ? ` · ${mixedDoor}` : ""}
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

      <Section title="Countertop">
        <p className="hint">{thicknessHint}</p>
        <div className="swatch-grid swatch-grid--dense">
          {tops.map((c) => (
            <FinishSwatch
              key={c.id}
              color={c.color}
              image={c.map}
              label={c.label}
              selected={countertop === c.id}
              onClick={() => setCountertop(c.id)}
            />
          ))}
        </div>
        <p className="hint">
          {ct?.label}
          {mixedTop && mixedTop !== studio.label ? ` · ${mixedTop}` : ""}
        </p>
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

      <Section title="Sink">
        <p className="hint">
          Fits this layout&apos;s {sinkCabinetWidth} mm sink bay. Wider bowls
          stay listed but are disabled.
        </p>
        <div className="swatch-grid swatch-grid--dense">
          {sinks.map((s) => {
            const fits = sinkFitsCabinet(s, sinkCabinetWidth);
            return (
              <FinishSwatch
                key={s.id}
                color={s.color}
                label={fits ? s.label : `${s.label} (needs ${s.minCabinetWidthMm} mm)`}
                selected={sinkId === s.id}
                disabled={!fits}
                onClick={() => fits && setSinkId(s.id)}
              />
            );
          })}
        </div>
        <p className="hint">
          {activeSink?.label ?? sinkId}
          {mixedSink && mixedSink !== studio.label ? ` · ${mixedSink}` : ""}
        </p>
      </Section>

      <Section title="Backsplash / back wall">
        <p className="hint">Same decor set as the worktops</p>
        <div className="swatch-grid swatch-grid--dense">
          {tops.map((c) => (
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
        <p className="hint">
          {BACKSPLASHES[backsplash]?.label}
          {mixedSplash && mixedSplash !== studio.label ? ` · ${mixedSplash}` : ""}
        </p>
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
