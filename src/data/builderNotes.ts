export type BuilderNote = {
  id: string;
  /** Short topic shown as a heading (e.g. Worktop). */
  topic: string;
  text: string;
};

/**
 * Specification / builder notes for this kitchen — install brief copy.
 * Keep notes concrete so they can go on a quote or site pack.
 */
export const BUILDER_NOTES: BuilderNote[] = [
  {
    id: "worktop-support",
    topic: "Worktop",
    text:
      "Support the worktop well underneath along the full run — including joins, sink/hob cutouts, and any overhang — so the slab cannot sag over time.",
  },
  {
    id: "worktop-depth-doors",
    topic: "Worktop",
    text:
      "Worktop depth = base carcass depth + 18 mm door/drawer front + 25 mm front overhang past those fronts (same on both runs and on L-returns).",
  },
  {
    id: "j-pull-handles",
    topic: "Handles",
    text:
      "Doors and drawers use integrated J-pull (J-channel) handles built into the front — not separate bar handles or knobs. Base units and drawers: continuous pull on the top edge of each front. Mid-wall (upper) units: pull on the bottom edge. Tall fridge: freezer door pull on top, fridge door pull on bottom (meeting at the split). Machine / fit the profile consistently along each run so the channel lines through.",
  },
  {
    id: "top-press-open",
    topic: "Top cabinets",
    text:
      "Ceiling-row (top) cabinets have no J-pull groove — flush fronts. Fit push-to-open / press latches (tip-on) so doors open with a press on the front.",
  },
  {
    id: "corner-door-post",
    topic: "Corner",
    text:
      "L-corner: base is a dual-face corner unit (north drawers + west return) — each face selects separately. West wall/top cabinets stop above the dishwasher so only that corner unit continues into the L. Fit an L-shaped finished filler (50 mm arms, door-panel thick) at the inner seam; north wall gap includes the 50 mm post.",
  },
  {
    id: "sink-undermount",
    topic: "Sink",
    text:
      "Sink is undermount only — bowl fixed under the worktop cutout (no overmount / sit-on option). Seal the cutout perimeter fully.",
  },
];

export const builderNotesForTopic = (topic: string) =>
  BUILDER_NOTES.filter(
    (n) => n.topic.toLowerCase() === topic.toLowerCase(),
  );
