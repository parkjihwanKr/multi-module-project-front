import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type PromotionPeriodValidationModalProps = {
  message: string;
  onClose: () => void;
};

export default function PromotionPeriodValidationModal({
  message,
  onClose,
}: PromotionPeriodValidationModalProps) {
  return (
    <HeaderModal labelledBy="promotion-period-validation-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-period-validation-title">프로모션 기간 안내</h2>
        <button type="button" aria-label="프로모션 기간 안내 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-register-confirm-modal">
        <p>{message}</p>
        <div className="promotion-register-confirm-actions is-single">
          <button type="button" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </HeaderModal>
  );
}
