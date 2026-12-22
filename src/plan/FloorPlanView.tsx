import { FIXTURE_OUTLINES, SHOWER_PANE } from "../model/fixtures";
import { LOGGIA, LOGGIA_FOOTPRINT } from "../model/loggia";
import { ROOM } from "../model/room";
import { INSTALL_KINDS, type InstallKind } from "../model/installations";
import { PlanFurniture } from "./PlanFurniture";
import { PlanInstallations, PlanSymbol } from "./PlanSymbols";
import {
  CUTOUTS,
  UNIT_OUTLINES,
  WORKTOP_BOXES,
  onRun,
  planRect,
} from "../model/kitchenGeometry";
import { wallFrame } from "../model/walls";
import { useKitchen } from "../state/useKitchen";

/** mm → SVG units */
const S = 0.085;
const PAD_L = 56;
const PAD_R = 140;
const PAD_T = 100;
const PAD_B = 96;
const JOG_X = 1970;
const JOG_Z = 520;

const SOUTH_CHAIN = [
  { len: 700, label: "700", kind: "solid" as const },
  { len: 900, label: "900", kind: "win" as const },
  { len: 1400, label: "1400", kind: "solid" as const },
  { len: 1600, label: "1600", kind: "win" as const },
  { len: 1050, label: "1050", kind: "solid" as const },
];

const EAST_CHAIN = [
  { len: 200, label: "200", kind: "solid" as const },
  { len: 1670, label: "1670", kind: "win" as const },
  { len: 1600, label: "1600", kind: "win" as const },
  { len: 800, label: "800", kind: "door" as const },
  { len: 180, label: "180", kind: "solid" as const },
];

/**
 * Dedicated 2D floor-plan renderer — footprint, windows, door, and dimensions.
 * Label lanes are kept apart so nothing overlaps.
 */
export const FloorPlanView = () => {
  const setDisplayMode = useKitchen((s) => s.setDisplayMode);
  const showInstallations = useKitchen((s) => s.show.installations);
  const showFurniture = useKitchen((s) => s.show.furniture);
  const setShow = useKitchen((s) => s.setShow);
  const select = useKitchen((s) => s.select);
  const selectedId = useKitchen((s) => s.selectedId);
  const W = ROOM.width;
  const D = ROOM.depth;
  const b = ROOM.bounds;
  const vbW = (b.maxX - b.minX) * S + PAD_L + PAD_R;
  const vbH = (b.maxZ - b.minZ) * S + PAD_T + PAD_B;
  const ox = PAD_L;
  const oy = PAD_T;

  const x = (mm: number) => ox + (mm - b.minX) * S;
  const y = (mm: number) => oy + (mm - b.minZ) * S;

  const footprints = ROOM.rooms.map(
    (room) =>
      room.footprint
        .map(([px, pz], i) => `${i === 0 ? "M" : "L"} ${x(px)} ${y(pz)}`)
        .join(" ") + " Z",
  );

  const openings = ROOM.openings.map((op) => {
    const frame = wallFrame(op.wall);
    const x0 = frame.origin[0] + frame.along[0] * op.x;
    const z0 = frame.origin[1] + frame.along[1] * op.x;
    const x1 = frame.origin[0] + frame.along[0] * (op.x + op.width);
    const z1 = frame.origin[1] + frame.along[1] * (op.x + op.width);
    return { op, x0, z0, x1, z1, frame };
  });

  const door = openings.find((o) => o.op.id === "north-door");
  const loggiaDoor = openings.find((o) => o.op.id === "east-door-loggia");
  const doorWall = door ? wallFrame(door.op.wall) : null;
  const doorFromStart = door?.op.x ?? 0;
  const doorFromEnd = doorWall
    ? doorWall.length - (door?.op.x ?? 0) - (door?.op.width ?? 0)
    : 0;
  const doorWallEndX = doorWall
    ? doorWall.origin[0] + doorWall.along[0] * doorWall.length
    : W;

  // Vertical lanes (SVG y) — keep bands separated
  const northLetterY = y(b.minZ) - 44;
  const jogDimY = y(JOG_Z) + 14;
  // Continues the kitchen wall dimension: 1970 · 130 · 800 · 2750
  const northChainY = jogDimY;
  const southWinLabelY = y(D) - 14;
  const southSillY = y(D) - 26;
  const southChainY = y(D) + 20;
  const southChainLabelY = y(D) + 34;
  const southCaptionY = y(D) + 48;
  const overallSouthY = y(D) + 68;
  const eastChainX = x(LOGGIA.x1) + 12;

  return (
    <div className="floor-plan">
      <div className="floor-plan-toolbar">
        <div>
          <strong className="selectable">Floor plan</strong>
          <span className="muted selectable">
            2D · mm · north up · full apartment · ceiling {ROOM.height} mm
          </span>
        </div>
        <div className="floor-plan-actions">
          <button
            type="button"
            className={`chip${showFurniture ? " active" : ""}`}
            aria-pressed={showFurniture}
            onClick={() => setShow("furniture", !showFurniture)}
          >
            Furniture
          </button>
          <button
            type="button"
            className={`chip${showInstallations ? " active" : ""}`}
            aria-pressed={showInstallations}
            onClick={() => setShow("installations", !showInstallations)}
          >
            Outlets
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setDisplayMode("scene")}
          >
            Back to 3D
          </button>
        </div>
      </div>

      <div className="floor-plan-canvas">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          className="floor-plan-svg"
        >
          {/* Wall mass outside the interior footprint (plan thicknesses) */}
          {ROOM.walls.map((w) => {
            const t = w.thickness;
            const [ox, oz] = w.origin;
            const [ax, az] = w.along;
            const [nx, nz] = w.outward;
            const x0 = ox;
            const z0 = oz;
            const x1 = ox + ax * w.length;
            const z1 = oz + az * w.length;
            const ox0 = x0 - nx * t;
            const oz0 = z0 - nz * t;
            const ox1 = x1 - nx * t;
            const oz1 = z1 - nz * t;
            const d = [
              `M ${x(x0)} ${y(z0)}`,
              `L ${x(x1)} ${y(z1)}`,
              `L ${x(ox1)} ${y(oz1)}`,
              `L ${x(ox0)} ${y(oz0)}`,
              "Z",
            ].join(" ");
            return (
              <path
                key={w.id}
                d={d}
                fill="var(--border)"
                stroke="none"
                opacity={0.85}
              />
            );
          })}

          {footprints.map((d, i) => (
            <path
              key={ROOM.rooms[i].id}
              d={d}
              fill="var(--panel-2)"
              stroke="var(--text)"
              strokeWidth={1.5}
            />
          ))}

          {/* Loggia: the parapet around its floor */}
          <rect
            x={x(LOGGIA.x0)}
            y={y(LOGGIA.z0)}
            width={(LOGGIA.x1 - LOGGIA.x0) * S}
            height={(LOGGIA.z1 - LOGGIA.z0) * S}
            fill="var(--border)"
            opacity={0.5}
          />
          <polygon
            points={LOGGIA_FOOTPRINT.map(([px, pz]) => `${x(px)},${y(pz)}`).join(" ")}
            fill="var(--panel-2)"
            stroke="var(--fg-subtle)"
            strokeWidth={0.8}
          />
          <text
            className="floor-plan-label"
            x={x((LOGGIA.x0 + LOGGIA.x1 - LOGGIA.parapet) / 2)}
            y={y(3850)}
            fontSize={12}
            fill="var(--text)"
            textAnchor="middle"
            fontWeight={600}
          >
            Loggia
            <tspan
              x={x((LOGGIA.x0 + LOGGIA.x1 - LOGGIA.parapet) / 2)}
              dy={14}
              fontSize={10}
              fontWeight={400}
              fill="var(--muted)"
            >
              {LOGGIA.x1 - LOGGIA.parapet - LOGGIA.x0} × {LOGGIA.z1 - LOGGIA.parapet - LOGGIA.z0}
            </tspan>
          </text>

          {/* Heating and bathroom fittings */}
          {FIXTURE_OUTLINES.map((o) => {
            const w = (o.maxX - o.minX) * S;
            const h = (o.maxZ - o.minZ) * S;
            const round = o.kind === "toilet" ? h / 2 : 2;
            return (
              <g
                key={o.id}
                fill="var(--surface-3)"
                stroke="var(--fg-subtle)"
                strokeWidth={0.8}
              >
                <rect x={x(o.minX)} y={y(o.minZ)} width={w} height={h} rx={round} />
                {o.kind === "basin" && (
                  <rect
                    x={x(o.minX) + w * 0.28}
                    y={y(o.minZ) + h * 0.08}
                    width={w * 0.65}
                    height={h * 0.84}
                    rx={6}
                  />
                )}
                {o.kind === "shower" && (
                  <>
                    <circle cx={x(o.minX) + w / 2} cy={y(o.minZ) + 12} r={4} />
                    {/* Glass of the walk-in shower */}
                    <line
                      x1={x(o.minX)}
                      x2={x(SHOWER_PANE.maxX)}
                      y1={y(o.maxZ) - 1}
                      y2={y(o.maxZ) - 1}
                      stroke="var(--accent)"
                      strokeWidth={2}
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* Kitchen: worktops, then floor-standing units */}
          {WORKTOP_BOXES.map((box) => {
            const r = planRect(box);
            return (
              <rect
                key={r.id}
                x={x(r.minX)}
                y={y(r.minZ)}
                width={(r.maxX - r.minX) * S}
                height={(r.maxZ - r.minZ) * S}
                fill="var(--surface-3)"
              />
            );
          })}
          {UNIT_OUTLINES.map(({ unit, minX, maxX, minZ, maxZ }) => {
            const w = (maxX - minX) * S;
            const h = (maxZ - minZ) * S;
            return (
              <g
                key={unit.id}
                className="plan-symbol"
                stroke={selectedId === unit.id ? "var(--accent)" : "var(--fg-subtle)"}
                strokeWidth={selectedId === unit.id ? 2 : 0.8}
                fill="none"
                onClick={() => select(unit.id)}
              >
                <title>{`${unit.label}, ${unit.width} mm`}</title>
                <rect x={x(minX)} y={y(minZ)} width={w} height={h} fill="var(--surface-3)" />
                {unit.row === "tall" && unit.fronts.length > 0 && (
                  <path d={`M ${x(minX)} ${y(minZ)} l ${w} ${h} m ${-w} 0 l ${w} ${-h}`} />
                )}
              </g>
            );
          })}
          <PlanSink sx={x} sy={y} />
          <PlanHob sx={x} sy={y} />
          {showFurniture && <PlanFurniture sx={x} sy={y} scale={S} />}
          {/* Door leaves, drawn open, with their swing */}
          {openings.map(({ op, x0, z0, x1, z1, frame }) => {
            if (op.kind !== "door") return null;
            const atStart = op.swing.endsWith("left");
            const [hx, hz] = atStart ? [x0, z0] : [x1, z1];
            const [fx, fz] = atStart ? [x1, z1] : [x0, z0];
            const tx = hx + frame.outward[0] * op.width;
            const tz = hz + frame.outward[1] * op.width;
            const clockwise =
              (fx - hx) * (tz - hz) - (fz - hz) * (tx - hx) > 0 ? 1 : 0;
            const r = op.width * S;
            return (
              <path
                key={op.id}
                d={`M ${x(fx)} ${y(fz)} A ${r} ${r} 0 0 ${clockwise} ${x(tx)} ${y(tz)} L ${x(hx)} ${y(hz)}`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={0.9}
                opacity={0.7}
              />
            );
          })}

          {/* West run length — left of west wall */}
          <DimLine
            x1={x(0) - 36}
            y1={y(JOG_Z)}
            x2={x(0) - 36}
            y2={y(D)}
            label="3930"
            labelSide="left"
          />
          {/* Room depth — outside the east opening chain */}
          <DimLine
            x1={eastChainX + 46}
            y1={y(0)}
            x2={eastChainX + 46}
            y2={y(D)}
            label={`${D}`}
            labelSide="right"
          />
          {/* Jog stub — length outside the wall mass */}
          <DimLine
            x1={x(JOG_X) + 14}
            y1={y(0)}
            x2={x(JOG_X) + 14}
            y2={y(JOG_Z)}
            label="520"
            labelSide="right"
          />
          {/* North-kitchen wall length — inside kitchen, below the wall */}
          <DimLine
            x1={x(0)}
            y1={jogDimY}
            x2={x(JOG_X)}
            y2={jogDimY}
            label="1970"
            labelSide="below"
          />

          {/* North door chain — inside the living room */}
          {door && doorWall && (
            <g>
              <DimLine
                x1={x(doorWall.origin[0])}
                y1={northChainY}
                x2={x(door.x0)}
                y2={northChainY}
                label={`${doorFromStart}`}
                labelSide="below"
              />
              <DimLine
                x1={x(door.x0)}
                y1={northChainY}
                x2={x(door.x1)}
                y2={northChainY}
                label={`${door.op.width}`}
                labelSide="above"
              />
              <DimLine
                x1={x(door.x1)}
                y1={northChainY}
                x2={x(doorWallEndX)}
                y2={northChainY}
                label={`${doorFromEnd}`}
                labelSide="above"
              />
            </g>
          )}

          <text
            className="floor-plan-label"
            x={x((b.minX + b.maxX) / 2)}
            y={northLetterY}
            fontSize={13}
            fill="var(--text)"
            textAnchor="middle"
            fontWeight={600}
          >
            N
          </text>

          {ROOM.rooms.map((room) => (
            <text
              key={room.id}
              className="floor-plan-label"
              x={x(room.labelAt[0])}
              y={y(room.labelAt[1])}
              fontSize={12}
              fill="var(--text)"
              textAnchor="middle"
              fontWeight={600}
            >
              {room.label}
              <tspan
                x={x(room.labelAt[0])}
                dy={14}
                fontSize={10}
                fontWeight={400}
                fill="var(--muted)"
              >
                {room.size}
              </tspan>
            </text>
          ))}

          {/* Opening marks + labels in clear bands */}
          {openings.map(({ op, x0, z0, x1, z1, frame }) => {
            const mx = (x0 + x1) / 2;
            const mz = (z0 + z1) / 2;
            const south = op.wall === "south";
            // Labels sit on the room side of the wall; the living door's goes
            // on the hall side, clear of the dimension chain.
            const [nx, nz] = frame.outward;
            const labelX = x(mx) + nx * 10;
            const labelAnchor = nx < 0 ? "end" : nx > 0 ? "start" : "middle";
            const labelY =
              op.id === "north-door" ? y(mz) - 16 : y(mz) + nz * 18;
            const mark = (
              <line
                x1={x(x0)}
                y1={y(z0)}
                x2={x(x1)}
                y2={y(z1)}
                stroke="var(--accent)"
                strokeWidth={5}
                strokeLinecap="square"
              />
            );
            // The outlet symbols sit where the sizes are written
            if (showInstallations) return <g key={op.id}>{mark}</g>;
            if (op.kind === "window") {
              return (
                <g key={op.id}>
                  {mark}
                  <text
                    className="floor-plan-label"
                    x={labelX}
                    y={south ? southWinLabelY : labelY - 4}
                    fontSize={10}
                    fill="var(--text)"
                    textAnchor={labelAnchor}
                    fontWeight={600}
                  >
                    {op.width}×{op.height}
                  </text>
                  <text
                    className="floor-plan-label"
                    x={labelX}
                    y={south ? southSillY : labelY + 8}
                    fontSize={9}
                    fill="var(--muted)"
                    textAnchor={labelAnchor}
                  >
                    {op.sillHeight > 0 ? `sill ${op.sillHeight}` : "to the floor"}
                  </text>
                </g>
              );
            }
            return (
              <g key={op.id}>
                {mark}
                <text
                  className="floor-plan-label"
                  x={labelX}
                  y={labelY}
                  fontSize={10}
                  fill="var(--text)"
                  textAnchor={labelAnchor}
                  fontWeight={600}
                >
                  {op.glazed ? "glass door" : "door"} {op.width}×{op.height}
                </text>
              </g>
            );
          })}

          {/* South pier chain — below the south wall */}
          {(() => {
            let cursor = 0;
            return SOUTH_CHAIN.map((seg, i) => {
              const x1 = x(cursor);
              const x2 = x(cursor + seg.len);
              cursor += seg.len;
              return (
                <g key={`s-${i}`}>
                  <line
                    x1={x1}
                    y1={southChainY}
                    x2={x2}
                    y2={southChainY}
                    stroke={
                      seg.kind === "win" ? "var(--accent)" : "var(--muted)"
                    }
                    strokeWidth={1}
                  />
                  <line
                    x1={x1}
                    y1={southChainY - 4}
                    x2={x1}
                    y2={southChainY + 4}
                    stroke="var(--muted)"
                  />
                  <line
                    x1={x2}
                    y1={southChainY - 4}
                    x2={x2}
                    y2={southChainY + 4}
                    stroke="var(--muted)"
                  />
                  <text
                    className="floor-plan-label"
                    x={(x1 + x2) / 2}
                    y={southChainLabelY}
                    fontSize={10}
                    fill={seg.kind === "win" ? "var(--text)" : "var(--muted)"}
                    textAnchor="middle"
                  >
                    {seg.label}
                  </text>
                </g>
              );
            });
          })()}
          <text
            className="floor-plan-label"
            x={x(W / 2)}
            y={southCaptionY}
            fontSize={9}
            fill="var(--muted)"
            textAnchor="middle"
          >
            south wall · west → east
          </text>

          {/* East wall chain — north → south, outside the loggia */}
          {(() => {
            let cursor = 0;
            const chainX = eastChainX;
            return EAST_CHAIN.map((seg, i) => {
              const y1 = y(cursor);
              const y2 = y(cursor + seg.len);
              cursor += seg.len;
              const open = seg.kind !== "solid";
              return (
                <g key={`e-${i}`}>
                  <line
                    x1={chainX}
                    y1={y1}
                    x2={chainX}
                    y2={y2}
                    stroke={open ? "var(--accent)" : "var(--muted)"}
                    strokeWidth={1}
                  />
                  <line
                    x1={chainX - 4}
                    y1={y1}
                    x2={chainX + 4}
                    y2={y1}
                    stroke="var(--muted)"
                  />
                  <line
                    x1={chainX - 4}
                    y1={y2}
                    x2={chainX + 4}
                    y2={y2}
                    stroke="var(--muted)"
                  />
                  <text
                    className="floor-plan-label"
                    x={chainX + 8}
                    y={(y1 + y2) / 2 + 3}
                    fontSize={10}
                    fill={open ? "var(--text)" : "var(--muted)"}
                    textAnchor="start"
                  >
                    {seg.label}
                  </text>
                </g>
              );
            });
          })()}
          <text
            className="floor-plan-label"
            x={eastChainX - 4}
            y={y(D) + 16}
            fontSize={9}
            fill="var(--muted)"
            textAnchor="start"
          >
            east wall · N→S
          </text>

          {/* Overall width — furthest south band */}
          <DimLine
            x1={x(0)}
            y1={overallSouthY}
            x2={x(W)}
            y2={overallSouthY}
            label={`${W}`}
            labelSide="below"
          />

          {showInstallations && <PlanInstallations sx={x} sy={y} />}
        </svg>
      </div>

      <div className="floor-plan-legend selectable">
        <span>
          Windows: width × height (mm), sill height from finished floor
        </span>
        <span>
          Hall door: {door?.op.width}×{door?.op.height} · {doorFromStart} mm from
          the kitchen wall · {doorFromEnd} mm from the NE corner
        </span>
        <span>
          East loggia: 1670 + 1600 fixed glazing to the floor · glass door{" "}
          {loggiaDoor?.op.width}×{loggiaDoor?.op.height}
        </span>
        <span>
          Walls (plan): west {ROOM.walls.find((w) => w.id === "west")?.thickness}{" "}
          · south {ROOM.walls.find((w) => w.id === "south")?.thickness} · east{" "}
          {ROOM.walls.find((w) => w.id === "east")?.thickness} · partitions{" "}
          {ROOM.wallThickness} mm
        </span>
        <span>
          North wing: entrance / hall · bathroom (with shaft) · bedroom
        </span>
        {showInstallations && (
          <>
            {(Object.keys(INSTALL_KINDS) as InstallKind[]).map((kind) => (
              <span key={kind} className="floor-plan-legend-item">
                <svg width={16} height={16} viewBox="-8 -8 16 16" aria-hidden="true">
                  <PlanSymbol kind={kind} x={0} y={0} />
                </svg>
                {INSTALL_KINDS[kind].label}
              </span>
            ))}
            <span>Numbers: kitchen circuits, dashed from where their cables leave the wall</span>
          </>
        )}
      </div>
    </div>
  );
};

type PlanScale = { sx: (mm: number) => number; sy: (mm: number) => number };

const PlanSink = ({ sx, sy }: PlanScale) => {
  const { x, z, w, d } = CUTOUTS.west;
  const [cx, cz] = onRun("west", x + w / 2, z + d / 2);
  return (
    <g stroke="var(--fg-subtle)" fill="none" pointerEvents="none">
      <rect
        x={sx(cx - d / 2)}
        y={sy(cz - w / 2)}
        width={d * S}
        height={w * S}
        rx={4}
        fill="var(--surface-2)"
      />
      <circle cx={sx(cx)} cy={sy(cz)} r={2.5} />
    </g>
  );
};

const PlanHob = ({ sx, sy }: PlanScale) => {
  const { x, z, w, d } = CUTOUTS.north;
  const [cx, cz] = onRun("north", x + w / 2, z + d / 2);
  return (
    <g stroke="var(--fg-subtle)" fill="none" pointerEvents="none">
      <rect x={sx(cx - w / 2)} y={sy(cz - d / 2)} width={w * S} height={d * S} rx={2} fill="var(--surface-2)" />
      {[-1, 1].flatMap((i) =>
        [-1, 1].map((j) => (
          <circle key={`${i}${j}`} cx={sx(cx + i * w * 0.24)} cy={sy(cz + j * d * 0.24)} r={6} />
        )),
      )}
    </g>
  );
};
const DimLine = ({
  x1,
  y1,
  x2,
  y2,
  label,
  labelSide = "auto",
  labelNudgeY = 0,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  labelSide?: "auto" | "above" | "below" | "left" | "right";
  /** Extra SVG px shift for the label (avoids collisions on short segments). */
  labelNudgeY?: number;
}) => {
  const horizontal = Math.abs(x2 - x1) >= Math.abs(y2 - y1);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const tick = 5;
  const side =
    labelSide === "auto" ? (horizontal ? "above" : "right") : labelSide;

  let tx = mx;
  let ty = my;
  let anchor: "middle" | "start" | "end" = "middle";
  if (side === "above") {
    ty = my - 6;
  } else if (side === "below") {
    ty = my + 12;
  } else if (side === "left") {
    tx = mx - 8;
    ty = my + 3;
    anchor = "end";
  } else if (side === "right") {
    tx = mx + 8;
    ty = my + 3;
    anchor = "start";
  }
  ty += labelNudgeY;

  return (
    <g stroke="var(--muted)" fill="var(--text)">
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={1} />
      {horizontal ? (
        <>
          <line x1={x1} y1={y1 - tick} x2={x1} y2={y1 + tick} />
          <line x1={x2} y1={y2 - tick} x2={x2} y2={y2 + tick} />
        </>
      ) : (
        <>
          <line x1={x1 - tick} y1={y1} x2={x1 + tick} y2={y1} />
          <line x1={x2 - tick} y1={y2} x2={x2 + tick} y2={y2} />
        </>
      )}
      <text
        className="floor-plan-label"
        x={tx}
        y={ty}
        fontSize={10}
        textAnchor={anchor}
      >
        {label}
      </text>
    </g>
  );
};
