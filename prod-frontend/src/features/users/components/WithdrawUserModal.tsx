import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type WithdrawUserModalProps = {
  isSubmitting: boolean;
  message: string;
  onClose: () => void;
  onConfirm: () => void;
};

export default function WithdrawUserModal({ isSubmitting, message, onClose, onConfirm }: WithdrawUserModalProps) {
  return (
    <HeaderModal labelledBy="withdraw-user-title" onClose={onClose}>
      <section className="my-page-withdraw-modal">
        <button className="not-implemented-close" type="button" aria-label="회원 탈퇴 확인 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
        <h2 id="withdraw-user-title">정말로 회원 탈퇴를 하시겠습니까?</h2>
        <p>탈퇴 후에는 현재 계정으로 저장된 회원 정보를 다시 사용할 수 없습니다.</p>
        <div>
          <button className="my-page-danger-button" type="button" disabled={isSubmitting} onClick={onConfirm}>
            {isSubmitting ? "처리 중" : "예"}
          </button>
          <button className="my-page-outline-button" type="button" onClick={onClose}>
            아니오
          </button>
        </div>
        {message ? <p role="status">{message}</p> : null}
      </section>
    </HeaderModal>
  );
}
