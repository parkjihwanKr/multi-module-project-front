type Props = {
  approveLabel?: string;
  disabled?: boolean;
  isSubmitting?: boolean;
  onApprove: () => void;
  onReject: () => void;
};

/** 요청자가 최종안을 승인하거나 반려할 때 사용하는 공통 액션 영역이다. */
export default function FinalApprovalActions({
  approveLabel = "최종안 승인",
  disabled = false,
  isSubmitting = false,
  onApprove,
  onReject,
}: Props) {
  return (
    <div className="product-review-decision-actions">
      <button className="promotion-create-submit" disabled={disabled || isSubmitting} onClick={onApprove} type="button">
        {isSubmitting ? "처리 중..." : approveLabel}
      </button>
      <button className="product-review-reject-button" disabled={disabled || isSubmitting} onClick={onReject} type="button">
        {isSubmitting ? "처리 중..." : "반려"}
      </button>
    </div>
  );
}
