import type { ReactNode } from "react";
import { WORKTOPS, unitById, type Unit } from "../../model/kitchen";
import { FURNITURE_DOORS, furnitureById, type Furniture } from "../../model/furniture";
import { INSTALL_KINDS, installPointOf, type InstallPoint } from "../../model/installations";
import { WORKTOP_ID, openableFronts, unitReach } from "../../model/kitchenGeometry";
import { TABLE_STYLES } from "../../model/tables";
import { WORKTOP_DEPTH, WORKTOP_HEIGHT, WORKTOP_THICKNESS } from "../../model/units";
import { useKitchen } from "../../state/useKitchen";
import { TableChoice } from "../TableChoice";
import { Icon } from "./Icon";

type Row = [label: string, value: string];

type CardProps = {
  title: string;
  note?: string;
  rows: Row[];
  action?: { label: string; run: () => void };
  /** Under the title. */
  children?: ReactNode;
};

const Card = ({ title, note, rows, action, children }: CardProps) => {
  const select = useKitchen((s) => s.select);
  return (
    <div className="selection-card">
      <div className="selection-card-top">
        <strong className="selectable">{title}</strong>
        {action && (
          <button type="button" className="btn btn-sm" onClick={action.run}>
            {action.label}
          </button>
        )}
        <button
          type="button"
          className="icon-btn"
          title="Deselect"
          aria-label="Deselect"
          onClick={() => select(null)}
        >
          <Icon name="close" size={16} />
        </button>
      </div>
      {children}
      <dl className="inspect-dims">
        {rows.map(([label, value]) => (
          <div key={label} className="inspect-dims-row">
            <dt>{label}</dt>
            <dd className="selectable">{value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="hint selectable">{note}</p>}
    </div>
  );
};

const UnitCard = ({ unit }: { unit: Unit }) => {
  const open = useKitchen((s) => s.open);
  const setOpen = useKitchen((s) => s.setOpen);
  const fronts = openableFronts(unit);
  const isOpen = fronts.some((id) => open[id] ?? open.__all);
  return (
    <Card
      title={unit.label}
      rows={[
        ["Width", `${unit.width} mm`],
        ["Depth with front", `${unitReach(unit)} mm`],
        ["Height", `${unit.height} mm`],
        ["Above the floor", `${unit.bottom} mm`],
      ]}
      action={
        fronts.length > 0
          ? { label: isOpen ? "Close" : "Open", run: () => setOpen(fronts, !isOpen) }
          : undefined
      }
    />
  );
};

const PointCard = ({ point }: { point: InstallPoint }) => (
  <Card
    title={point.label}
    note={point.note}
    rows={[
      ["Type", INSTALL_KINDS[point.kind].label],
      ...(point.y === undefined ? [] : [["Above the floor", `${point.y} mm`] as Row]),
      ["East of the kitchen's west wall", `${Math.round(point.at[0])} mm`],
      ["South of the living room's north wall", `${Math.round(point.at[1])} mm`],
    ]}
  />
);

const FurnitureCard = ({ piece }: { piece: Furniture }) => {
  const raised = useKitchen((s) => s.deskRaised);
  const setRaised = useKitchen((s) => s.setDeskRaised);
  const doors = FURNITURE_DOORS[piece.id];
  const doorsOpen = useKitchen((s) => Boolean(doors?.some((id) => s.open[id])));
  const setOpen = useKitchen((s) => s.setOpen);
  const actions: Partial<Record<Furniture["id"], CardProps["action"]>> = {
    desk: { label: raised ? "Lower to sit" : "Raise to stand", run: () => setRaised(!raised) },
  };
  const action = doors
    ? { label: doorsOpen ? "Close" : "Open", run: () => setOpen(doors, !doorsOpen) }
    : actions[piece.id];
  return <Card title={piece.label} note={piece.note} rows={piece.rows} action={action} />;
};

const TableCard = ({ piece }: { piece: Furniture }) => {
  const { top, base, chairs } = TABLE_STYLES[useKitchen((s) => s.table)];
  return (
    <Card
      title={piece.label}
      note={piece.note}
      rows={[...piece.rows, ["Top", top], ["Base", base], ["Chairs", chairs]]}
    >
      <TableChoice />
    </Card>
  );
};

const WORKTOP_ROWS: Row[] = [
  ...WORKTOPS.map(({ run, from, to }): Row => [
    run === "west" ? "West part, with the corner" : "North part",
    `${to - from} × ${WORKTOP_DEPTH} mm`,
  ]),
  ["Thickness", `${WORKTOP_THICKNESS} mm`],
  ["Top above the floor", `${WORKTOP_HEIGHT} mm`],
];

/** Sizes of whatever is selected in the scene or on the plan. */
export const SelectionCard = () => {
  const selectedId = useKitchen((s) => s.selectedId);
  const unit = unitById(selectedId);
  const piece = furnitureById(selectedId);
  const point = installPointOf(selectedId);

  if (unit) return <UnitCard unit={unit} />;
  if (piece?.id === "table") return <TableCard piece={piece} />;
  if (piece) return <FurnitureCard piece={piece} />;
  if (point) return <PointCard point={point} />;
  if (selectedId === WORKTOP_ID) return <Card title="Worktop" rows={WORKTOP_ROWS} />;
  return null;
};
