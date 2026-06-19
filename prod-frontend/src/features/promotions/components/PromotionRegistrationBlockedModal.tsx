import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type PromotionRegistrationBlockedModalProps = {
  onClose: () => void;
};

export default function PromotionRegistrationBlockedModal({ onClose }: PromotionRegistrationBlockedModalProps) {
  return (
    <HeaderModal labelledBy="promotion-registration-blocked-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-registration-blocked-title">프로모션 등록 이용 안내</h2>
        <button type="button" aria-label="프로모션 등록 이용 안내 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-register-confirm-modal">
        <p>금요일 오후 06시 01분부터 월요일 오전 08시 59까지 이용할 수 없습니다.</p>
        <div className="promotion-register-confirm-actions is-single">
          <button type="button" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </HeaderModal>
  );
}
