import { getStatusPresentation } from "../constants/status";

type Props = { status?: string | null; className?: string };

export default function StatusBadge({ status, className }: Props) {
  const presentation = getStatusPresentation(status);
  return <span className={`status-badge status-badge--tone-${presentation.tone}${className ? ` ${className}` : ""}`}>{presentation.label}</span>;
}
