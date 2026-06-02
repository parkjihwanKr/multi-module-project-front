type ConfirmActionButtonsProps = {
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  confirmLabel?: string;
};

export default function ConfirmActionButtons({
  onCancel,
  onConfirm,
  cancelLabel = "아니오",
  confirmLabel = "예",
}: ConfirmActionButtonsProps) {
  return (
    <div className="modal-action-row">
      <button type="button" onClick={onConfirm}>
        {confirmLabel}
      </button>
      <button type="button" onClick={onCancel}>
        {cancelLabel}
      </button>
    </div>
  );
}
