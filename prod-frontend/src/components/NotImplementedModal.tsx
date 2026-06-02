import closeIcon from "../asset/icon/common/close.svg";
import HeaderModal from "./header/HeaderModal";

type NotImplementedModalProps = {
  title: string;
  description?: string;
  onClose: () => void;
};

export default function NotImplementedModal({
  title,
  description = "아직 미구현된 기능입니다.",
  onClose,
}: NotImplementedModalProps) {
  return (
    <HeaderModal labelledBy="not-implemented-modal-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="not-implemented-modal-title">{title}</h2>
        <button type="button" aria-label="미구현 안내 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="header-modal-content">
        <span className="modal-center-message">{description}</span>
      </div>
    </HeaderModal>
  );
}
