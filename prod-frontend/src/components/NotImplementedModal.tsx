import closeIcon from "../asset/icon/common/close.svg";
import shoppingCat from "../asset/logo/shopping-cat.png";
import HeaderModal from "./header/HeaderModal";

type NotImplementedModalProps = {
  title: string;
  description?: string;
  onClose: () => void;
};

export default function NotImplementedModal({
  title,
  description = "더 안정적인 서비스를 제공하기 위해 현재 개발 중입니다.",
  onClose,
}: NotImplementedModalProps) {
  return (
    <HeaderModal labelledBy="not-implemented-modal-title" onClose={onClose}>
      <section className="not-implemented-modal">
        <button className="not-implemented-close" type="button" aria-label={`${title} 미구현 안내 닫기`} onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
        <img className="not-implemented-cat" src={shoppingCat} alt="" aria-hidden="true" />
        <h2 id="not-implemented-modal-title">
          아직 <strong>미구현된</strong> 기능입니다
        </h2>
        <p>{description}</p>
        <button className="not-implemented-confirm" type="button" onClick={onClose}>
          확인
        </button>
      </section>
    </HeaderModal>
  );
}
