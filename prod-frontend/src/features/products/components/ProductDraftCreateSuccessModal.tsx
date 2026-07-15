import { useNavigate } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type ProductDraftCreateSuccessModalProps = {
  onClose: () => void;
};

export default function ProductDraftCreateSuccessModal({ onClose }: ProductDraftCreateSuccessModalProps) {
  const navigate = useNavigate();

  const moveToMyProducts = () => {
    onClose();
    navigate("/products/my");
  };

  return (
    <HeaderModal labelledBy="product-draft-create-success-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="product-draft-create-success-title">상품 초안 등록 완료</h2>
        <button type="button" aria-label="상품 초안 등록 완료 안내 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="header-modal-content">
        <strong className="modal-center-message">성공적으로 상품 초안 등록을 성공하였습니다.</strong>
        <div className="modal-action-row">
          <button type="button" onClick={moveToMyProducts}>나의 상품으로 이동</button>
          <button type="button" onClick={onClose}>확인</button>
        </div>
      </div>
    </HeaderModal>
  );
}
