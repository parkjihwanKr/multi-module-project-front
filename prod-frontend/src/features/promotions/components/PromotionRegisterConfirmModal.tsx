import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import type { PromotionPeriodAvailabilityResponse } from "../api/checkPromotionPeriodAvailability";

type PromotionRegisterConfirmModalProps = {
  availability: PromotionPeriodAvailabilityResponse | null;
  notice: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function PromotionRegisterConfirmModal({
  availability,
  notice,
  onClose,
  onConfirm,
}: PromotionRegisterConfirmModalProps) {
  return (
    <HeaderModal labelledBy="promotion-register-confirm-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-register-confirm-title">프로모션 등록 안내</h2>
        <button type="button" aria-label="프로모션 등록 안내 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-register-confirm-modal">
        <p>{notice}</p>
        {availability && (
          <p>
            현재 같은 기간 등록 수량은 {availability.registeredCount}개이며, 추가 가능 수량은 {availability.remainingCount}개입니다.
          </p>
        )}
        <strong>그래도 진행하시겠습니까?</strong>
        <div className="promotion-register-confirm-actions">
          <button type="button" onClick={onClose}>
            취소
          </button>
          <button type="button" onClick={onConfirm}>
            진행
          </button>
        </div>
      </div>
    </HeaderModal>
  );
}
