import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import { PROMOTION_TYPE_OPTIONS } from "../constants/promotionCreate";

type PromotionGuidelineModalProps = {
  onClose: () => void;
};

export default function PromotionGuidelineModal({ onClose }: PromotionGuidelineModalProps) {
  return (
    <HeaderModal labelledBy="promotion-guideline-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-guideline-title">프로모션 등록 가이드라인</h2>
        <button type="button" aria-label="프로모션 등록 가이드라인 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-guideline-modal">
        <strong>등록 전 확인 사항</strong>
        <ul>
          <li>프로모션 비용은 선택한 프로모션 타입과 기간 기준으로 자동 계산됩니다.</li>
          <li>기간은 월요일부터 일요일까지 일주일 단위로만 등록할 수 있습니다.</li>
          <li>시작 일시는 월요일 09:00, 종료 일시는 월요일 08:59로 고정됩니다.</li>
          {PROMOTION_TYPE_OPTIONS.map((type) => (
            <li key={type.value}>
              {type.label}는 같은 기간 최대 {type.registrationLimit}개까지 등록할 수 있습니다.
            </li>
          ))}
          <li>등록 후 심사 상태에 따라 실제 노출 여부가 결정됩니다.</li>
        </ul>
      </div>
    </HeaderModal>
  );
}
