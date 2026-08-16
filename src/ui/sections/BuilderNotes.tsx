import { BUILDER_NOTES, type BuilderNote } from "../../data/builderNotes";
import { Section } from "./Section";

type Props = {
  notes?: BuilderNote[];
  title?: string;
  /** Skip the section chrome (e.g. under Countertop). */
  bare?: boolean;
};

/** Install reminders for builders / site brief. */
export const BuilderNotes = ({
  notes = BUILDER_NOTES,
  title = "Specification",
  bare = false,
}: Props) => {
  if (notes.length === 0) return null;
  const list = (
    <ul className="builder-notes">
      {notes.map((n) => (
        <li key={n.id} className="builder-note selectable">
          <strong>{bare ? `Builder note · ${n.topic}` : n.topic}</strong>
          <p className="hint">{n.text}</p>
        </li>
      ))}
    </ul>
  );
  if (bare) return list;
  return <Section title={title}>{list}</Section>;
};
