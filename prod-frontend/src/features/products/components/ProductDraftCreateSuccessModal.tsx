import { useNavigate } from "react-router-dom";
import closeIcon from "../../../asset/icon/common/close.svg";
import successIcon from "../../../asset/icon/common/success.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type ProductDraftCreateSuccessModalProps = {
  destination: string;
  destinationLabel: string;
  onClose: () => void;
};

export default function ProductDraftCreateSuccessModal({
  destination,
  destinationLabel,
  onClose,
}: ProductDraftCreateSuccessModalProps) {
  const navigate = useNavigate();

  const moveToDestination = () => {
    onClose();
    navigate(destination);
  };

  return (
    <HeaderModal labelledBy="product-draft-create-success-title" onClose={onClose}>
      <section className="standard-response-success-modal">
        <header className="header-modal-header">
          <h2 id="product-draft-create-success-title" className="sr-only">요청 성공</h2>
          <button type="button" aria-label="성공 안내 닫기" onClick={onClose}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>
        <div className="header-modal-content">
          <img className="standard-response-success-icon" src={successIcon} alt="" aria-hidden="true" />
          <h3>요청이 성공적으로 처리되었습니다</h3>
          <div className="modal-action-row">
            <button type="button" onClick={moveToDestination}>{destinationLabel}</button>
          </div>
        </div>
      </section>
    </HeaderModal>
  );
}
