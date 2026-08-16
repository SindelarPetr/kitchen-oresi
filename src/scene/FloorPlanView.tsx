import { ROOM } from "../data/room";
import { COUNTERTOPS } from "../catalog";
import { wallFrame } from "../layout/wallFrame";
import { useResolvedScene } from "../layout/useResolvedScene";
import {
  formatWorktopDimsLine,
  summarizeWorktops,
} from "../layout/worktopDims";
import { useKitchen } from "../state/useKitchen";

/** mm → SVG units */
const S = 0.085;
const PAD_L = 56;
const PAD_R = 80;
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
  const countertopId = useKitchen((s) => s.countertop);
  const scene = useResolvedScene();
  const W = ROOM.width;
  const D = ROOM.depth;
  const vbW = W * S + PAD_L + PAD_R;
  const vbH = D * S + PAD_T + PAD_B;
  const ox = PAD_L;
  const oy = PAD_T;

  const x = (mm: number) => ox + mm * S;
  const y = (mm: number) => oy + mm * S;

  const worktopDims = formatWorktopDimsLine(
    summarizeWorktops(
      scene.countertops,
      COUNTERTOPS[countertopId]?.thickness ?? 20,
    ),
  );

  const footprint =
    ROOM.footprint
      .map(([px, pz], i) => `${i === 0 ? "M" : "L"} ${x(px)} ${y(pz)}`)
      .join(" ") + " Z";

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

  const jogWall = ROOM.walls.find((w) => w.id === "jog");
  const jogT = jogWall?.thickness ?? ROOM.wallThickness;

  // Vertical lanes (SVG y) — keep bands separated
  const northChainY = y(0) - 24;
  const northCaptionY = y(0) - 54;
  const northLetterY = y(0) - 72;
  const doorLabelY = y(0) + 16;
  const jogDimY = y(JOG_Z) + 14;
  const jogThickY = y(JOG_Z * 0.42);
  const southWinLabelY = y(D) - 14;
  const southSillY = y(D) - 26;
  const southChainY = y(D) + 20;
  const southChainLabelY = y(D) + 34;
  const southCaptionY = y(D) + 48;
  const overallSouthY = y(D) + 68;

  return (
    <div className="floor-plan">
      <div className="floor-plan-toolbar">
        <div>
          <strong className="selectable">Floor plan</strong>
          <span className="muted selectable">
            2D · mm · north up · ceiling {ROOM.height} mm
          </span>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setDisplayMode("scene")}
        >
          Back to 3D
        </button>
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

          <path
            d={footprint}
            fill="var(--panel-2)"
            stroke="var(--text)"
            strokeWidth={1.5}
          />

          {/* West run length — left of west wall */}
          <DimLine
            x1={x(0) - 22}
            y1={y(JOG_Z)}
            x2={x(0) - 22}
            y2={y(D)}
            label="3930"
            labelSide="left"
          />
          {/* Room depth — outside the east opening chain */}
          <DimLine
            x1={x(W) + 54}
            y1={y(0)}
            x2={x(W) + 54}
            y2={y(D)}
            label={`${D}`}
            labelSide="right"
          />
          {/* Jog stub — length outside the wall mass */}
          <DimLine
            x1={x(JOG_X + jogT) + 14}
            y1={y(0)}
            x2={x(JOG_X + jogT) + 14}
            y2={y(JOG_Z)}
            label="520"
            labelSide="right"
          />
          {/* Jog thickness (plan partition leaf) */}
          <DimLine
            x1={x(JOG_X)}
            y1={jogThickY}
            x2={x(JOG_X + jogT)}
            y2={jogThickY}
            label={`${jogT}`}
            labelSide="above"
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

          {/* North door chain — above the north wall (outside) */}
          {door && doorWall && (
            <g>
              <DimLine
                x1={x(doorWall.origin[0])}
                y1={northChainY}
                x2={x(door.x0)}
                y2={northChainY}
                label={`${doorFromStart}`}
                labelSide="above"
                labelNudgeY={-10}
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
              <text
                className="floor-plan-label"
                x={x((doorWall.origin[0] + doorWallEndX) / 2)}
                y={northCaptionY}
                fontSize={9}
                fill="var(--muted)"
                textAnchor="middle"
              >
                north wall · jog → door → NE
              </text>
            </g>
          )}

          <text
            className="floor-plan-label"
            x={x(W / 2)}
            y={northLetterY}
            fontSize={13}
            fill="var(--text)"
            textAnchor="middle"
            fontWeight={600}
          >
            N
          </text>

          {/* Opening marks + labels in clear bands */}
          {openings.map(({ op, x0, z0, x1, z1 }) => {
            const mx = (x0 + x1) / 2;
            const mz = (z0 + z1) / 2;
            const east = op.wall === "east";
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
            if (op.kind === "window") {
              return (
                <g key={op.id}>
                  {mark}
                  <text
                    className="floor-plan-label"
                    x={east ? x(W) - 10 : x(mx)}
                    y={east ? y(mz) - 4 : southWinLabelY}
                    fontSize={10}
                    fill="var(--text)"
                    textAnchor={east ? "end" : "middle"}
                    fontWeight={600}
                  >
                    {op.width}×{op.height}
                  </text>
                  <text
                    className="floor-plan-label"
                    x={east ? x(W) - 10 : x(mx)}
                    y={east ? y(mz) + 8 : southSillY}
                    fontSize={9}
                    fill="var(--muted)"
                    textAnchor={east ? "end" : "middle"}
                  >
                    sill {op.sillHeight}
                  </text>
                </g>
              );
            }
            return (
              <g key={op.id}>
                {mark}
                <text
                  className="floor-plan-label"
                  x={east ? x(W) - 10 : x(mx)}
                  y={east ? y(mz) : doorLabelY}
                  fontSize={10}
                  fill="var(--text)"
                  textAnchor={east ? "end" : "middle"}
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

          {/* East loggia chain — north → south, right of the wall */}
          {(() => {
            let cursor = 0;
            const chainX = x(W) + 20;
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
            x={x(W) + 20}
            y={y(D) + 16}
            fontSize={9}
            fill="var(--muted)"
            textAnchor="middle"
          >
            east · N→S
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
        </svg>
      </div>

      <div className="floor-plan-legend selectable">
        <span>
          Windows: width × height (mm), sill height from finished floor
        </span>
        <span>
          Hall door: {door?.op.width}×{door?.op.height} · {doorFromStart} mm from
          jog · {doorFromEnd} mm from NE corner
        </span>
        <span>
          East loggia: 1670 + 1600 windows (sill 600) · glass door{" "}
          {loggiaDoor?.op.width}×{loggiaDoor?.op.height}
        </span>
        <span>
          Walls (plan): west {ROOM.walls.find((w) => w.id === "west")?.thickness}{" "}
          · south/east{" "}
          {ROOM.walls.find((w) => w.id === "south")?.thickness} · partitions{" "}
          {ROOM.wallThickness} mm
        </span>
        <span>{worktopDims}</span>
      </div>
    </div>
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
