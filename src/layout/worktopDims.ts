import { WORKTOP_HEIGHT, worktopDepthFromCarcass } from "../units";
import type { BoxSegment } from "./types";

export type WorktopDimsSummary = {
  /** Main-run lengths along each wall (corner return legs omitted). */
  runs: Array<{ runId: string; length: number }>;
  depth: number;
  thickness: number;
  /** Finished floor → top of worktop. */
  heightFromFloor: number;
};

/** Summarise layout worktops for UI copy (Finishes / floor plan / inspect). */
export const summarizeWorktops = (
  countertops: BoxSegment[],
  thickness: number,
): WorktopDimsSummary => {
  const mains = countertops.filter((c) => /-ct-0$/.test(c.id));
  const depth = Math.round(
    mains[0]?.size.depth ?? worktopDepthFromCarcass(560),
  );
  const runs = mains.map((c) => ({
    runId: c.id.replace(/-ct-0$/, ""),
    length: Math.round(c.size.width),
  }));
  return {
    runs,
    depth,
    thickness: Math.round(thickness),
    heightFromFloor: WORKTOP_HEIGHT,
  };
};

export const formatWorktopDimsLine = (s: WorktopDimsSummary): string => {
  const lengths =
    s.runs.length === 0
      ? "—"
      : s.runs.map((r) => `${r.runId} ${r.length}`).join(" · ");
  return `Worktop: length ${lengths} mm · depth ${s.depth} mm · thickness ${s.thickness} mm · height ${s.heightFromFloor} mm from floor`;
};
