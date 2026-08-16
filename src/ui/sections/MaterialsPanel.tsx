import { useEffect, useState } from "react";
import {
  BACKSPLASHES,
  COUNTERTOPS,
  FINISHES,
  INTERIORS,
  STUDIO_IDS,
  STUDIOS,
  countertopsForStudio,
  finishesForFamily,
  type FinishId,
  type InteriorId,
} from "../../catalog";
import { useKitchen } from "../../state/useKitchen";
import { useResolvedScene } from "../../layout/useResolvedScene";
import { formatWorktopDimsLine, summarizeWorktops } from "../../layout/worktopDims";
import { builderNotesForTopic } from "../../data/builderNotes";
import { BuilderNotes } from "./BuilderNotes";
import { Section } from "./Section";
import { SwatchPicker } from "./SwatchPicker";

const INTERIOR_LIST = Object.values(INTERIORS) as (typeof INTERIORS)[InteriorId][];

const studioLabelFor = (studio: string | undefined) =>
  studio && studio in STUDIOS ? STUDIOS[studio as keyof typeof STUDIOS].label : null;

export const MaterialsPanel = () => {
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

  const scene = useResolvedScene();
  const selected = scene.modules.find(
    (m) =>
      m.id === selectedId ||
      (selectedId?.endsWith("-return") && m.id === selectedId.replace(/-return$/, "")),
  );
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

  const ct = COUNTERTOPS[countertop];
  const activeDoor = FINISHES[activeFinish];
  const mixedDoor = studioLabelFor(activeDoor?.studio);
  const mixedTop = studioLabelFor(ct?.studio);
  const mixedSplash = studioLabelFor(BACKSPLASHES[backsplash]?.studio);

  const thicknessHint = ct?.nominalThickness
    ? `Layout thickness 20 mm (IKEA ${ct.nominalThickness} mm in store)`
    : "Layout thickness 20 mm so wall cabinets stay aligned";
  const worktopDims = formatWorktopDimsLine(
    summarizeWorktops(scene.countertops, ct?.thickness ?? 20),
  );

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

      <Section title="Cabinet finish">
        <SwatchPicker
          items={finishes.map((f) => ({
            id: f.id,
            color: f.color,
            image: f.map,
            label: f.label,
          }))}
          selected={activeFinish}
          onSelect={(id) => applyFinish(id as FinishId)}
          searchable
          filters={studio.families}
          filter={family}
          onFilter={setFamily}
        />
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
        <p className="hint">
          Apply the current swatch to a cabinet group, or click a cabinet in
          the scene to override just that unit.
        </p>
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

      <Section title="Cabinet interior">
        <SwatchPicker
          items={INTERIOR_LIST.map((c) => ({
            id: c.id,
            color: c.color,
            label: c.label,
          }))}
          selected={cabinetInterior}
          onSelect={(id) => setCabinetInterior(id as InteriorId)}
        />
        <p className="hint">{INTERIORS[cabinetInterior]?.label}</p>
      </Section>

      <Section title="Drawer interiors / back panels">
        <SwatchPicker
          items={INTERIOR_LIST.map((c) => ({
            id: c.id,
            color: c.color,
            label: c.label,
          }))}
          selected={drawerInterior}
          onSelect={(id) => setDrawerInterior(id as InteriorId)}
        />
        <p className="hint">{INTERIORS[drawerInterior]?.label}</p>
      </Section>

      <Section title="Countertop">
        <p className="hint">{thicknessHint}</p>
        <p className="hint selectable">{worktopDims}</p>
        <SwatchPicker
          items={tops.map((c) => ({
            id: c.id,
            color: c.color,
            image: c.map,
            label: c.label,
          }))}
          selected={countertop}
          onSelect={(id) => setCountertop(id as typeof countertop)}
          searchable
        />
        <p className="hint">
          {ct?.label}
          {mixedTop && mixedTop !== studio.label ? ` · ${mixedTop}` : ""}
        </p>
        <BuilderNotes bare notes={builderNotesForTopic("Worktop")} />
      </Section>

      <Section title="Backsplash / back wall">
        <p className="hint">Same decor set as the worktops</p>
        <SwatchPicker
          items={tops.map((c) => ({
            id: c.id,
            color: c.color,
            image: c.map,
            label: c.label,
          }))}
          selected={backsplash}
          onSelect={(id) => setBacksplash(id as typeof backsplash)}
          searchable
        />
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
    </>
  );
};
