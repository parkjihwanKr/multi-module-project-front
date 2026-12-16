import { useId } from "react";
import closeIcon from "../asset/icon/common/close.svg";
import HeaderModal from "./header/HeaderModal";

export type StockOption = { id: string; color: string; swatch: string; size: string; quantity: number };

type Props = {
  options: StockOption[];
  selectedId: string;
  onSelect: (option: StockOption) => void;
  onClose: () => void;
};

export default function StockAvailabilityModal({ options, selectedId, onSelect, onClose }: Props) {
  const titleId = useId();
  return <HeaderModal labelledBy={titleId} onClose={onClose}>
    <header className="header-modal-header">
      <h2 id={titleId}>색상/사이즈 재고</h2>
      <button type="button" aria-label="재고 조회 닫기" onClick={onClose}><img className="modal-close-icon" src={closeIcon} alt="" /></button>
    </header>
    <div className="header-modal-content stock-availability-list">
      <p>주문할 색상과 사이즈를 선택해 주세요.</p>
      {options.length ? options.map((option) => <button type="button" key={option.id}
        className={`stock-availability-option${option.id === selectedId ? " is-selected" : ""}`}
        aria-pressed={option.id === selectedId} disabled={option.quantity <= 0} onClick={() => { onSelect(option); onClose(); }}>
        <span className="stock-color-swatch" style={{ backgroundColor: option.swatch }} aria-hidden="true" />
        <span>{option.color} / {option.size} : {option.quantity.toLocaleString("ko-KR")}개</span>
        <small>{option.quantity <= 0 ? "품절" : option.id === selectedId ? "선택됨" : "선택"}</small>
      </button>) : <p role="status">확인할 수 있는 옵션 재고가 없습니다.</p>}
    </div>
  </HeaderModal>;
}
