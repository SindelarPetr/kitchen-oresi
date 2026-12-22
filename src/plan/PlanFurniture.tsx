import type { ReactNode } from "react";
import {
  BED,
  CHAIR,
  DESK,
  FURNITURE,
  HALL_CABINET,
  HALL_CABINET_DOOR,
  LOGGIA_CHAIR,
  LOGGIA_EGG,
  LOGGIA_TABLE,
  MONITOR,
  SOFA,
  WARDROBE,
  WARDROBE_MIRROR,
  WARDROBE_SECTION,
  furnitureById,
  type FurnitureId,
} from "../model/furniture";
import { TABLE } from "../model/tables";
import { useKitchen } from "../state/useKitchen";

const { length: L, depth: D, returnLength: R, returnDepth, arm } = SOFA;
const BACK = 235;
/** Where the sofa's two parts meet. */
const JOINT = L - returnDepth;

/** Seen from above, in each piece's own millimetres. */
const DRAWINGS: Record<FurnitureId, ReactNode> = {
  desk: <rect x={-DESK.width / 2} y={0} width={DESK.width} height={DESK.depth} rx={12} />,
  monitor: (
    <path
      d={`M ${-MONITOR.width / 2} 80 Q 0 0 ${MONITOR.width / 2} 80 v -34 Q 0 -44 ${-MONITOR.width / 2} 46 Z`}
    />
  ),
  chair: (
    <>
      <circle r={CHAIR.base / 2} fill="none" strokeDasharray="45 35" />
      <rect x={-269} y={-140} width={538} height={430} rx={110} />
      <path d="M -200 -120 Q 0 -190 200 -120 L 190 -190 Q 0 -260 -190 -190 Z" />
    </>
  ),
  table: (
    <>
      {[0, 180].map((side) => (
        <g key={side} transform={`rotate(${TABLE.turn + side}) translate(0 ${-TABLE.chairFrom})`}>
          <circle r={TABLE.chair.width / 2} />
          <path fill="none" d="M -190 0 A 190 190 0 0 1 190 0" />
        </g>
      ))}
      <circle r={TABLE.diameter / 2} />
    </>
  ),
  sofa: (
    <>
      <path d={`M 0 0 H ${L} V ${R} H ${JOINT} V ${D} H 0 Z`} />
      <path
        fill="none"
        d={`M ${arm} ${BACK} H ${L - BACK} V ${R - 280} H ${L} M ${arm} 0 V ${D - 215} H 0 M ${JOINT} 0 V ${D} M ${(arm + JOINT) / 2} ${BACK} V ${D} M ${JOINT} 915 H ${L - BACK}`}
      />
    </>
  ),
  bed: (
    <>
      <rect x={-BED.width / 2} y={0} width={BED.width} height={BED.length} rx={20} />
      <path
        fill="none"
        d={`M ${-BED.width / 2} ${BED.headboard.depth} H ${BED.width / 2} M ${-BED.width / 2} 720 H ${BED.width / 2}`}
      />
      {[-1, 1].map((side) => (
        <rect key={side} x={(side * BED.mattress.width) / 4 - 360} y={170} width={720} height={480} rx={70} />
      ))}
    </>
  ),
  nightstands: furnitureById("nightstands")?.footprint.map((r) => (
    <rect key={r.x} x={r.x} y={r.z} width={r.w} height={r.d} rx={12} />
  )),
  wardrobe: (
    <>
      <rect x={-WARDROBE.width / 2} y={0} width={WARDROBE.width} height={WARDROBE.depth} />
      <path
        fill="none"
        d={WARDROBE.sections
          .slice(1)
          .map((_, i) => `M ${-WARDROBE.width / 2 + WARDROBE.filler + (i + 1) * WARDROBE_SECTION} 0 v ${WARDROBE.depth}`)
          .join(" ")}
      />
      {WARDROBE_MIRROR.xs.map((x) => (
        <rect key={x} x={x - WARDROBE_MIRROR.width / 2} y={WARDROBE.depth - 30} width={WARDROBE_MIRROR.width} height={30} />
      ))}
      <path fill="none" strokeDasharray="60 40" d={`M ${-WARDROBE.width / 2} 290 h ${WARDROBE.width}`} />
    </>
  ),
  "hall-cabinet": (
    <>
      <rect x={-HALL_CABINET.width / 2} y={0} width={HALL_CABINET.width} height={HALL_CABINET.depth} />
      <path
        fill="none"
        d={HALL_CABINET.columns
          .slice(1)
          .map((_, i) => `M ${-HALL_CABINET.width / 2 + HALL_CABINET.filler + (i + 1) * HALL_CABINET_DOOR} 0 v ${HALL_CABINET.depth}`)
          .join(" ")}
      />
    </>
  ),
  "loggia-egg": (
    <>
      <circle cy={LOGGIA_EGG.base / 2} r={LOGGIA_EGG.base / 2} fill="none" />
      <ellipse
        cy={LOGGIA_EGG.basket.back + LOGGIA_EGG.basket.depth / 2}
        rx={LOGGIA_EGG.width / 2}
        ry={LOGGIA_EGG.basket.depth / 2}
      />
      <path fill="none" d={`M 0 0 V ${LOGGIA_EGG.basket.back + LOGGIA_EGG.basket.depth / 2}`} />
    </>
  ),
  "loggia-table": <circle r={LOGGIA_TABLE.diameter / 2} />,
  "loggia-chair": (
    <>
      <rect
        x={-LOGGIA_CHAIR.width / 2}
        y={-LOGGIA_CHAIR.depth / 2}
        width={LOGGIA_CHAIR.width}
        height={LOGGIA_CHAIR.depth}
        rx={30}
      />
      <path fill="none" d="M -275 340 V -150 H 275 V 340" />
    </>
  ),
};

/** Furniture on the floor plan; click for its sizes. */
export const PlanFurniture = ({
  sx,
  sy,
  scale,
}: {
  /** World mm → SVG. */
  sx: (mm: number) => number;
  sy: (mm: number) => number;
  scale: number;
}) => {
  const select = useKitchen((s) => s.select);
  const selectedId = useKitchen((s) => s.selectedId);
  return (
    <>
      {FURNITURE.map(({ id, label, at, rotationY }) => (
        <g
          key={id}
          className="plan-symbol"
          fill="var(--surface-3)"
          stroke={selectedId === id ? "var(--accent)" : "var(--fg-subtle)"}
          strokeWidth={(selectedId === id ? 2 : 0.8) / scale}
          transform={`translate(${sx(at[0])} ${sy(at[1])}) rotate(${(-rotationY * 180) / Math.PI}) scale(${scale})`}
          onClick={() => select(id)}
        >
          <title>{label}</title>
          {DRAWINGS[id]}
        </g>
      ))}
    </>
  );
};
