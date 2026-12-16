import type { ReactNode } from "react";

type SummaryPanelProps = {
  title: string;
  children: ReactNode;
  className?: string;
  as?: "section" | "aside";
  ariaLabel?: string;
};

export default function SummaryPanel({
  title,
  children,
  className,
  as: Element = "section",
  ariaLabel,
}: SummaryPanelProps) {
  return (
    <Element className={["summary-panel", className].filter(Boolean).join(" ")} aria-label={ariaLabel}>
      <h2>{title}</h2>
      {children}
    </Element>
  );
}
