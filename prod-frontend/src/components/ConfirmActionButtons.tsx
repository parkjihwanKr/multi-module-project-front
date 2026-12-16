type ConfirmActionButtonsProps = {
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  cancelDisabled?: boolean;
  confirmDisabled?: boolean;
  confirmLabel?: string;
};

export default function ConfirmActionButtons({
  onCancel,
  onConfirm,
  cancelLabel = "아니오",
  cancelDisabled = false,
  confirmDisabled = false,
  confirmLabel = "예",
}: ConfirmActionButtonsProps) {
  return (
    <div className="modal-action-row">
      <button type="button" disabled={confirmDisabled} onClick={onConfirm}>
        {confirmLabel}
      </button>
      <button type="button" disabled={cancelDisabled} onClick={onCancel}>
        {cancelLabel}
      </button>
    </div>
  );
}
