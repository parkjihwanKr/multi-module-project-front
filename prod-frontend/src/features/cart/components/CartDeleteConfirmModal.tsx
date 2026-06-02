import ConfirmActionButtons from "../../../components/ConfirmActionButtons";
import HeaderModal from "../../../components/header/HeaderModal";
import closeIcon from "../../../asset/icon/common/close.svg";

type CartDeleteConfirmModalProps = {
  count: number;
  onClose: () => void;
  onConfirm: () => void;
};

export default function CartDeleteConfirmModal({
  count,
  onClose,
  onConfirm,
}: CartDeleteConfirmModalProps) {
  return (
      <HeaderModal labelledBy="cart-delete-confirm-title" onClose={onClose}>
        <header className="header-modal-header">
          <h2 id="cart-delete-confirm-title">장바구니 삭제</h2>
          <button type="button" aria-label="삭제 확인 모달 닫기" onClick={onClose}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>

        <div className="header-modal-content">
        <span className="modal-center-message">
          현재 페이지에 등록되어있는 상품 {count}개를 삭제하시겠습니까?
        </span>

          <ConfirmActionButtons onCancel={onClose} onConfirm={onConfirm} />
        </div>
      </HeaderModal>
  );
}
