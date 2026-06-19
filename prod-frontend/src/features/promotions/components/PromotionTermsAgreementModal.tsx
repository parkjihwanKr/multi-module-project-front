import { useState } from "react";
import closeIcon from "../../../asset/icon/common/close.svg";
import HeaderModal from "../../../components/header/HeaderModal";
import type { PromotionPeriodAvailabilityResponse } from "../api/checkPromotionPeriodAvailability";

type PromotionTermsAgreementModalProps = {
  availability: PromotionPeriodAvailabilityResponse | null;
  notice: string;
  onClose: () => void;
  onAgree: (termsAgreed: boolean) => void;
};

export default function PromotionTermsAgreementModal({
  availability,
  notice,
  onClose,
  onAgree,
}: PromotionTermsAgreementModalProps) {
  const [termsAgreed, setTermsAgreed] = useState(false);

  return (
    <HeaderModal labelledBy="promotion-terms-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="promotion-terms-title">프로모션 이용약관 동의</h2>
        <button type="button" aria-label="프로모션 이용약관 동의 닫기" onClick={onClose}>
          <img className="modal-close-icon" src={closeIcon} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className="promotion-terms-modal">
        <p>{notice}</p>
        {availability && (
          <p>
            현재 같은 기간 등록 수량은 {availability.registeredCount}개이며 추가 가능 수량은{" "}
            {availability.remainingCount}개입니다.
          </p>
        )}
        <ul>
          <li>등록된 프로모션은 결제 및 운영 정책에 따라 검수될 수 있습니다.</li>
          <li>프로모션 기간, 비용, 상품 정보가 정확함을 확인했습니다.</li>
          <li>환불 및 취소는 프로모션 상태와 노출 기간에 따라 제한될 수 있습니다.</li>
        </ul>
        <label className="promotion-terms-checkbox">
          <input
            type="checkbox"
            checked={termsAgreed}
            onChange={(event) => setTermsAgreed(event.target.checked)}
          />
          <span>위 프로모션 이용약관에 동의합니다.</span>
        </label>
        <div className="promotion-register-confirm-actions">
          <button type="button" onClick={onClose}>
            취소
          </button>
          <button type="button" disabled={!termsAgreed} onClick={() => onAgree(termsAgreed)}>
            동의
          </button>
        </div>
      </div>
    </HeaderModal>
  );
}
