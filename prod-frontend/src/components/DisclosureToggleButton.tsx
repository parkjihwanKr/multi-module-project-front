type DisclosureToggleButtonProps = {
  className?: string;
  collapseLabel?: string;
  expandLabel?: string;
  isExpanded: boolean;
  onToggle: () => void;
};

export default function DisclosureToggleButton({
  className = "",
  collapseLabel = "[접기]",
  expandLabel = "[더보기]",
  isExpanded,
  onToggle,
}: DisclosureToggleButtonProps) {
  const buttonClassName = ["disclosure-toggle-button", className].filter(Boolean).join(" ");

  return (
    <button className={buttonClassName} type="button" onClick={onToggle}>
      {isExpanded ? collapseLabel : expandLabel}
    </button>
  );
}
