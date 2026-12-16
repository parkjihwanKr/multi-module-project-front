import type { ReactNode } from "react";

type CardSummaryProps = {
  className?: string;
  icon: string;
  isActive?: boolean;
  label: string;
  menu?: ReactNode;
  onClick?: () => void;
  value: ReactNode;
};

export default function CardSummary({ className, icon, isActive = false, label, menu, onClick, value }: CardSummaryProps) {
  const content = <>
    <span className={isActive ? "is-active" : undefined}><img src={icon} alt="" aria-hidden="true" /></span>
    <strong>{label}</strong>
    <b>{value}</b>
  </>;

  return <article className={`card-summary${className ? ` ${className}` : ""}`}>
    {onClick ? <button type="button" className="card-summary-button" aria-pressed={isActive} onClick={onClick}>{content}</button> : <div className="card-summary-content">{content}</div>}
    {menu ? <div className="card-summary-menu">{menu}</div> : null}
  </article>;
}
