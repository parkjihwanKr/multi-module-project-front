import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type ProductNameCheckModalProps = {
  message: string;
  onClose: () => void;
};

export default function ProductNameCheckModal({ message, onClose }: ProductNameCheckModalProps) {
  return (
    <HeaderModal labelledBy="product-name-check-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="product-name-check-title">상품명 중복 확인</h2>
        <button type="button" aria-label="상품명 중복 확인 안내 닫기" onClick={onClose}>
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
