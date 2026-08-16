import { useState } from "react";
import { CABINETS, APPLIANCES, COUNTERTOPS } from "../../catalog";
import { LAYOUTS } from "../../data/layouts";
import { ROOM } from "../../data/room";
import { useResolvedScene } from "../../layout/useResolvedScene";
import { wallThicknessOf } from "../../layout/wallFrame";
import {
  formatWorktopDimsLine,
  summarizeWorktops,
} from "../../layout/worktopDims";
import type { InspectTarget } from "../../layout/types";
import { useKitchen } from "../../state/useKitchen";
import { PANEL, WORKTOP_HEIGHT } from "../../units";

const SHELF_PLANK_MM = 18;

export const SelectionBar = () => {
  const selectedId = useKitchen((s) => s.selectedId);
  const inspect = useKitchen((s) => s.inspect);
  const open = useKitchen((s) => s.open);
  const toggleOpen = useKitchen((s) => s.toggleOpen);
  const clearOverride = useKitchen((s) => s.clearOverride);
  const overrides = useKitchen((s) => s.overrides);
  const countertopId = useKitchen((s) => s.countertop);
  const layoutId = useKitchen((s) => s.layoutId);
  const scene = useResolvedScene();
  const ct = COUNTERTOPS[countertopId];
  const worktopSummary = formatWorktopDimsLine(
    summarizeWorktops(scene.countertops, ct?.thickness ?? 20),
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [sizesOpen, setSizesOpen] = useState(false);

  if (!inspect && !selectedId) {
    return (
      <div className="selection-bar">
        <button
          type="button"
          className="selection-bar-toggle"
          onClick={() => setDetailsOpen((v) => !v)}
          aria-expanded={detailsOpen}
        >
          <strong>Kitchen planner</strong>
          <span className="selection-bar-toggle-hint">
            {detailsOpen ? "Hide details" : "Details"}
          </span>
        </button>
        {detailsOpen && (
          <div className="selection-bar-details">
            <span className="muted selectable">{worktopSummary}</span>
          </div>
        )}
      </div>
    );
  }

  const target: InspectTarget =
    inspect ??
    (selectedId ? { kind: "module", id: selectedId } : { kind: "module", id: "" });

  const moduleId =
    target.kind === "module"
      ? target.id
      : target.kind === "shelf" || target.kind === "drawer"
        ? target.moduleId
        : null;
  const baseModuleId = moduleId?.replace(/-return$/, "") ?? null;
  const isReturnFace = Boolean(moduleId && moduleId.endsWith("-return"));
  const mod = baseModuleId
    ? scene.modules.find((m) => m.id === baseModuleId)
    : undefined;
  const worktop =
    target.kind === "worktop"
      ? scene.countertops.find((c) => c.id === target.id)
      : undefined;

  const title = (() => {
    if (target.kind === "worktop") return ct?.label ?? "Worktop";
    if (target.kind === "shelf") return `Shelf ${target.index + 1}`;
    if (target.kind === "drawer") return `Drawer ${target.drawerIndex + 1}`;
    return (
      (mod &&
        (isReturnFace
          ? `${CABINETS[mod.catalogId]?.label ?? mod.catalogId} (return)`
          : (CABINETS[mod.catalogId]?.label ??
            APPLIANCES[mod.catalogId]?.label))) ||
      selectedId ||
      "Selection"
    );
  })();

  const idLabel = (() => {
    if (target.kind === "worktop") return target.id;
    if (target.kind === "shelf") return `${target.moduleId} · shelf ${target.index + 1}`;
    if (target.kind === "drawer") return `${target.moduleId}-d${target.drawerIndex}`;
    return selectedId ?? moduleId ?? "";
  })();

  const units = (() => {
    if (target.kind === "worktop" && worktop) {
      return `${Math.round(worktop.size.width)} × ${Math.round(worktop.size.depth)} mm`;
    }
    if (mod) {
      return `${mod.size.width} × ${mod.size.depth} × ${mod.size.height} mm`;
    }
    return "";
  })();

  const rows = buildDimRows(target, {
    mod,
    worktop,
    ctThickness: ct?.thickness,
    ctNominal: ct?.nominalThickness,
    wallThickness: (() => {
      if (mod) {
        const run = LAYOUTS[layoutId]?.layout.runs.find((r) => r.id === mod.runId);
        if (run) return wallThicknessOf(run.wall);
      }
      if (worktop) {
        const runId = worktop.id.replace(/-ct-\d+$/, "");
        const run = LAYOUTS[layoutId]?.layout.runs.find((r) => r.id === runId);
        if (run) return wallThicknessOf(run.wall);
      }
      return ROOM.wallThickness;
    })(),
  });

  const isOpen = selectedId
    ? Boolean(open[selectedId] || open.__all)
    : false;

  return (
    <div className="selection-bar">
      <div className="selection-bar-top">
        <div className="selection-bar-text">
          <strong className="selectable">{title}</strong>
          {idLabel && <span className="muted mono selectable">{idLabel}</span>}
          {units && <span className="muted mono selectable">{units}</span>}
        </div>
        <div className="row gap">
          {selectedId && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => toggleOpen(selectedId)}
            >
              {isOpen ? "Close" : "Open"}
            </button>
          )}
          {selectedId && overrides[selectedId] && (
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
      {rows.length > 0 && (
        <>
          <button
            type="button"
            className="selection-bar-expand"
            onClick={() => setSizesOpen((v) => !v)}
            aria-expanded={sizesOpen}
          >
            {sizesOpen ? "Hide sizes" : "Show sizes"}
          </button>
          {sizesOpen && (
            <dl className="inspect-dims">
              {rows.map((r) => (
                <div key={r.label} className="inspect-dims-row">
                  <dt>{r.label}</dt>
                  <dd className="selectable">{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      )}
    </div>
  );
};

const buildDimRows = (
  target: InspectTarget,
  ctx: {
    mod?: {
      size: { width: number; depth: number; height: number };
      kind: string;
      row?: string;
      catalogId: string;
      runId?: string;
    };
    worktop?: { size: { width: number; depth: number; height: number }; id?: string };
    ctThickness?: number;
    ctNominal?: number;
    wallThickness: number;
  },
): Array<{ label: string; value: string }> => {
  const rows: Array<{ label: string; value: string }> = [];
  const mm = (n: number) => `${Math.round(n)} mm`;
  const wallRow = {
    label: "Wall thickness",
    value: mm(ctx.wallThickness),
  };

  if (target.kind === "worktop" && ctx.worktop) {
    const t = ctx.ctThickness ?? ctx.worktop.size.height;
    rows.push(
      { label: "Length", value: mm(ctx.worktop.size.width) },
      { label: "Depth", value: mm(ctx.worktop.size.depth) },
      { label: "Thickness", value: mm(t) },
      { label: "Height (floor → top)", value: mm(WORKTOP_HEIGHT) },
    );
    if (ctx.ctNominal && ctx.ctNominal !== t) {
      rows.push({ label: "Nominal (store)", value: mm(ctx.ctNominal) });
    }
    rows.push(wallRow);
    return rows;
  }

  if (!ctx.mod) return rows;

  if (target.kind === "shelf") {
    const innerW = ctx.mod.size.width - PANEL * 2 - 8;
    const innerD = ctx.mod.size.depth - PANEL - 36;
    rows.push(
      { label: "Shelf width", value: mm(innerW) },
      { label: "Shelf depth", value: mm(innerD) },
      { label: "Plank thickness", value: mm(SHELF_PLANK_MM) },
      { label: "Cabinet W×D×H", value: `${ctx.mod.size.width} × ${ctx.mod.size.depth} × ${ctx.mod.size.height} mm` },
      { label: "Carcass panel", value: mm(PANEL) },
      wallRow,
    );
    return rows;
  }

  if (target.kind === "drawer") {
    const cab = CABINETS[ctx.mod.catalogId];
    const front = cab?.front;
    const splits =
      front && front.type === "drawers" ? front.splits : [1];
    const total = splits.reduce((a, b) => a + b, 0) || 1;
    const share = splits[target.drawerIndex] ?? 1;
    const drawerH = (ctx.mod.size.height * share) / total;
    rows.push(
      { label: "Drawer width", value: mm(ctx.mod.size.width) },
      { label: "Drawer height", value: mm(drawerH) },
      { label: "Carcass depth", value: mm(ctx.mod.size.depth) },
      { label: "Front / panel", value: mm(PANEL) },
      wallRow,
    );
    return rows;
  }

  rows.push(
    { label: "Width", value: mm(ctx.mod.size.width) },
    { label: "Depth", value: mm(ctx.mod.size.depth) },
    { label: "Height", value: mm(ctx.mod.size.height) },
    { label: "Kind", value: ctx.mod.kind + (ctx.mod.row ? ` · ${ctx.mod.row}` : "") },
    { label: "Carcass panel", value: mm(PANEL) },
    wallRow,
  );
  return rows;
};
