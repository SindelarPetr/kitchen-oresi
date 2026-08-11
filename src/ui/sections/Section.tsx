import type { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
};

export const Section = ({ title, children }: Props) => (
  <section className="section">
    <h3 className="section-title">{title}</h3>
    <div className="section-body">{children}</div>
  </section>
);
