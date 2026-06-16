import type { ReactNode } from "react";

type FormSectionProps = {
  children: ReactNode;
  number: number;
  title: string;
};

export default function FormSection({ children, number, title }: FormSectionProps) {
  return (
    <section className="promotion-create-card">
      <h2>
        <span>{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
