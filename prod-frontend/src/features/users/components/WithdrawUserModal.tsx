import closeIcon from "../../../asset/icon/common/close.svg";
import ConfirmActionButtons from "../../../components/ConfirmActionButtons";
import HeaderModal from "../../../components/header/HeaderModal";

type WithdrawUserModalProps = {
  isSubmitting: boolean;
  message: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function WithdrawUserModal({
  isSubmitting,
  message,
  onClose,
  onConfirm,
}: WithdrawUserModalProps) {
  return (
    <HeaderModal labelledBy="withdraw-user-title" onClose={onClose}>
      <section className="my-page-withdraw-modal">
        <header className="header-modal-header">
          <h2 id="withdraw-user-title">회원 탈퇴</h2>
          <button type="button" aria-label="회원 탈퇴 확인 닫기" onClick={onClose}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>
        <div className="header-modal-content">
          <strong className="modal-center-message">정말로 회원 탈퇴를 하시겠습니까?</strong>
          <span className="modal-center-message">탈퇴 후에는 현재 계정으로 저장된 회원 정보를 다시 사용할 수 없습니다.</span>
          <ConfirmActionButtons
            cancelLabel="아니오"
            confirmDisabled={isSubmitting}
            confirmLabel={isSubmitting ? "처리 중" : "예"}
            onCancel={onClose}
            onConfirm={onConfirm}
          />
          {message ? <p className="my-page-withdraw-status" role="status">{message}</p> : null}
        </div>
      </section>
    </HeaderModal>
  );
}
