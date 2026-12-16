import type { ReactNode } from "react";

type FormSectionProps = {
  children: ReactNode;
  headerAction?: ReactNode;
  number: number;
  title: string;
};

export default function FormSection({ children, headerAction, number, title }: FormSectionProps) {
  return (
    <section className="promotion-create-card">
      <h2>
        <span>{number}</span>
        {title}
        {headerAction ? <div className="promotion-create-card-header-action">{headerAction}</div> : null}
      </h2>
      {children}
    </section>
  );
}
