/**
 * Shared sink / cutout / tap placement in mm (module & run-local space).
 *
 * Module local: origin at carcass centre, +Z toward the room (front).
 * Run local: z = 0 at the wall (back of the worktop), +Z outward.
 */

export const SINK_REAR_CLEARANCE_MM = 70;

/** Bowl centre Z in module-local mm. */
export const sinkBowlCenterZ = (cabDepth: number, bowlDepth: number) =>
  -cabDepth / 2 + SINK_REAR_CLEARANCE_MM + bowlDepth / 2;

/**
 * Worktop hole in run-local mm (z from wall). X is left to the caller
 * so it can centre on the cabinet span.
 */
export const sinkCutoutFromWall = (bowlDepth: number) => ({
  z: SINK_REAR_CLEARANCE_MM,
  d: bowlDepth,
});

/** Tap base on the rear deck between wall and bowl (module-local Z). */
export const sinkTapZ = (cabDepth: number) =>
  -cabDepth / 2 + Math.min(40, SINK_REAR_CLEARANCE_MM * 0.55);
