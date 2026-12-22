import {
  INSTALL_KINDS,
  INSTALL_POINTS,
  KITCHEN_CIRCUITS,
  KITCHEN_FEED,
  installSelection,
  type InstallKind,
  type InstallPoint,
  type KitchenCircuit,
} from "../model/installations";
import { useKitchen } from "../state/useKitchen";
import { SYMBOLS } from "./symbols";

const R = 7;

/** Symbol on its disc, centred on (x, y) in SVG units. */
export const PlanSymbol = ({
  kind,
  x,
  y,
  r = R,
  selected = false,
}: {
  kind: InstallKind;
  x: number;
  y: number;
  r?: number;
  selected?: boolean;
}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle
      r={r}
      fill={INSTALL_KINDS[kind].color}
      stroke={selected ? "#fff" : "var(--panel-2)"}
      strokeWidth={selected ? 2 : 1}
    />
    <path
      d={SYMBOLS[kind]}
      transform={`scale(${(r * 1.5) / 24}) translate(-12 -12)`}
      fill="none"
      stroke="#fff"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

type CircuitMark = { circuit: KitchenCircuit; label: string; x: number; y: number };

/** Circuit numbers in front of their connection, moved out where they would cover something. */
const placeCircuits = (
  sx: (v: number) => number,
  sy: (v: number) => number,
  symbols: Placed[],
): CircuitMark[] => {
  const placed: CircuitMark[] = [];
  for (const circuit of KITCHEN_CIRCUITS) {
    for (const { run, point, label } of circuit.ends) {
      const at = (out: number) => ({
        x: sx(point[0] + (run === "west" ? out : 0)),
        y: sy(point[1] + (run === "north" ? out : 0)),
      });
      const covers = (out: number) => {
        const { x, y } = at(out);
        return [...symbols, ...placed].some((p) => Math.hypot(p.x - x, p.y - y) < R * 2);
      };
      let out = 330;
      while (covers(out)) out += 40;
      placed.push({ circuit, label, ...at(out) });
    }
  }
  return placed;
};

type Placed = { point: InstallPoint; x: number; y: number };

/**
 * Symbols stand just inside the room. Several on one spot, such as a switch
 * over a socket, line up away from the wall.
 */
const placeSymbols = (sx: (v: number) => number, sy: (v: number) => number): Placed[] => {
  const placed: Placed[] = [];
  for (const point of INSTALL_POINTS) {
    const [fx, fz] = point.facing ?? [0, 0];
    let x = sx(point.at[0]) + fx * (R + 3);
    let y = sy(point.at[1]) + fz * (R + 3);
    const taken = () => placed.some((p) => Math.hypot(p.x - x, p.y - y) < R * 2);
    for (let i = 0; i < 6 && (fx !== 0 || fz !== 0) && taken(); i++) {
      x += fx * (R + 1);
      y += fz * (R + 1);
    }
    placed.push({ point, x, y });
  }
  return placed;
};

/** Installation plan drawn over the floor plan. */
export const PlanInstallations = ({
  sx,
  sy,
}: {
  /** World mm → SVG. */
  sx: (mm: number) => number;
  sy: (mm: number) => number;
}) => {
  const select = useKitchen((s) => s.select);
  const selectedId = useKitchen((s) => s.selectedId);
  const [fx, fz] = KITCHEN_FEED.at;
  const symbols = placeSymbols(sx, sy);
  return (
    <g>
      {/* Kitchen circuits, straight from the feed to where they are needed */}
      {placeCircuits(sx, sy, symbols).map(({ circuit: c, label, x, y }) => (
        <g key={`${c.id}-${label}`}>
          <line
            x1={sx(fx)}
            y1={sy(fz) + R}
            x2={x}
            y2={y}
            stroke={c.color}
            strokeWidth={1.1}
            strokeDasharray="4 3"
          />
          <circle cx={x} cy={y} r={6.5} fill="var(--panel-2)" stroke={c.color} strokeWidth={1.2} />
          <text x={x} y={y + 3.2} fontSize={9} fontWeight={700} fill="var(--text)" textAnchor="middle">
            {c.id}
            <title>{`Circuit ${c.id}: ${c.label}, ${label}`}</title>
          </text>
        </g>
      ))}
      {symbols.map(({ point, x, y }) => (
        <g
          key={point.id}
          className="plan-symbol"
          onClick={() => select(installSelection(point.id))}
        >
          <title>
            {point.y === undefined ? point.label : `${point.label}, ${point.y} mm above the floor`}
          </title>
          <PlanSymbol
            kind={point.kind}
            x={x}
            y={y}
            selected={selectedId === installSelection(point.id)}
          />
        </g>
      ))}
    </g>
  );
};
