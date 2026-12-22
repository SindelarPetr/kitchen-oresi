import type { ReactNode } from "react";

type Props = {
  title: string;
  /** Optional control aligned with the section title (e.g. a segment switch). */
  action?: ReactNode;
  children: ReactNode;
};

export const Section = ({ title, action, children }: Props) => (
  <section className="section">
    <div className="section-header">
      <h3 className="section-title">{title}</h3>
      {action}
    </div>
    <div className="section-body">{children}</div>
  </section>
);
