import closeIcon from "../../../asset/icon/common/close.svg";
import ConfirmActionButtons from "../../../components/ConfirmActionButtons";
import HeaderModal from "../../../components/header/HeaderModal";
import type { GetPromotionResponse } from "../types";

type PromotionDeleteConfirmModalProps = {
  errorMessage: string;
  isDeleting: boolean;
  promotion: GetPromotionResponse;
  onClose: () => void;
  onConfirm: () => void;
};

export default function PromotionDeleteConfirmModal({
  errorMessage,
  isDeleting,
  promotion,
  onClose,
  onConfirm,
}: PromotionDeleteConfirmModalProps) {
  return (
    <HeaderModal className="promotion-delete-confirm-modal" labelledBy="promotion-delete-confirm-title" onClose={isDeleting ? () => undefined : onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-delete-confirm-title">프로모션 삭제</h2>
        <button type="button" aria-label="프로모션 삭제 확인 닫기" disabled={isDeleting} onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="header-modal-content">
        <p className="modal-center-message">해당 {promotion.title}을(를) 삭제하시겠습니까?</p>
        {errorMessage ? <p className="promotion-form-message" role="alert">{errorMessage}</p> : null}
        <ConfirmActionButtons
          cancelDisabled={isDeleting}
          cancelLabel="취소"
          confirmDisabled={isDeleting}
          confirmLabel={isDeleting ? "삭제 중" : "삭제"}
          onCancel={onClose}
          onConfirm={onConfirm}
        />
      </div>
    </HeaderModal>
  );
}
