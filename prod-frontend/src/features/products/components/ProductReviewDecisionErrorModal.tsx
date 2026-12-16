import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type ProductReviewDecisionErrorModalProps = {
  message: string;
  onClose: () => void;
};

export default function ProductReviewDecisionErrorModal({ message, onClose }: ProductReviewDecisionErrorModalProps) {
  return (
    <HeaderModal labelledBy="product-review-decision-error-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="product-review-decision-error-title">검수 처리 실패</h2>
        <button type="button" aria-label="검수 처리 실패 안내 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="header-modal-content">
        <p className="modal-center-message">{message}</p>
        <div className="modal-action-row">
          <button type="button" onClick={onClose}>확인</button>
        </div>
      </div>
    </HeaderModal>
  );
}
