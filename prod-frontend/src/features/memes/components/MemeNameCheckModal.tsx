import closeIcon from "../../../asset/icon/common/close.svg";
import successIcon from "../../../asset/icon/common/success.svg";
import HeaderModal from "../../../components/header/HeaderModal";

type MemeNameCheckModalProps = {
  message: string;
  onClose: () => void;
};

export default function MemeNameCheckModal({ message, onClose }: MemeNameCheckModalProps) {
  return (
    <HeaderModal labelledBy="meme-name-check-title" onClose={onClose}>
      <section className="standard-response-success-modal product-name-check-modal">
        <header className="header-modal-header">
          <h2 id="meme-name-check-title" className="sr-only">밈 이름 중복 확인</h2>
          <button type="button" aria-label="밈 이름 중복 확인 안내 닫기" onClick={onClose}>
            <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
          </button>
        </header>
        <div className="header-modal-content">
          <img className="standard-response-success-icon" src={successIcon} alt="" aria-hidden="true" />
          <h3>밈 이름 중복 확인</h3>
          <p className="product-name-check-message">{message}</p>
          <div className="modal-action-row">
            <button type="button" onClick={onClose}>확인</button>
          </div>
        </div>
      </section>
    </HeaderModal>
  );
}
