import { useState } from "react";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import SiteLayout from "../../../components/SiteLayout";
import PromotionGuidelineModal from "../components/PromotionGuidelineModal";
import PromotionPeriodValidationModal from "../components/PromotionPeriodValidationModal";
import PromotionRegistrationBlockedModal from "../components/PromotionRegistrationBlockedModal";
import PromotionRegisterConfirmModal from "../components/PromotionRegisterConfirmModal";
import PromotionTypeSelector from "../components/PromotionTypeSelector";
import { getRegisterNotice, usePromotionCreateForm } from "../hooks/usePromotionCreateForm";

export default function PromotionCreatePage() {
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const {
    availability,
    earliestStartDate,
    form,
    handleCheckPeriod,
    handleConfirmSubmit,
    handleSubmit,
    isConfirmOpen,
    isRegistrationBlockedOpen,
    periodMessage,
    periodValidationModalMessage,
    promotionDays,
    promotionFee,
    selectedPromotionType,
    setIsConfirmOpen,
    setIsRegistrationBlockedOpen,
    setPeriodValidationModalMessage,
    submitMessage,
    updateForm,
  } = usePromotionCreateForm();

  return (
    <SiteLayout>
      <section className="promotion-form-section" aria-labelledby="promotion-form-title">
        <header className="promotion-form-header">
          <div className="promotion-form-title-row">
            <h1 id="promotion-form-title">프로모션 등록</h1>
            <button
              type="button"
              className="promotion-guideline-button"
              aria-label="프로모션 등록 가이드라인 보기"
              onClick={() => setIsGuidelineOpen(true)}
            >
              <img src={guidelineIcon} alt="" aria-hidden="true" />
            </button>
          </div>
          <p>제목 옆 가이드 라인을 꼭 확인해주세요!</p>
        </header>

        <form className="promotion-form" onSubmit={handleSubmit}>
          <label>
            제목
            <input
              maxLength={80}
              placeholder="프로모션 제목을 입력하세요"
              value={form.title}
              onChange={(event) => updateForm("title", event.target.value)}
            />
          </label>

          <label>
            상품 ID
            <input
              required
              maxLength={64}
              placeholder="상품 ID를 입력하세요"
              value={form.productId}
              onChange={(event) => updateForm("productId", event.target.value)}
            />
          </label>

          <PromotionTypeSelector selectedType={form.type} onSelect={(type) => updateForm("type", type)} />

          <label>
            설명
            <textarea
              maxLength={1000}
              placeholder="프로모션 설명을 입력하세요"
              value={form.description}
              onChange={(event) => updateForm("description", event.target.value)}
              rows={8}
            />
          </label>

          <div className="promotion-calculated-fee" aria-live="polite">
            <span>프로모션 비용</span>
            <strong>{promotionFee.toLocaleString("ko-KR")}원</strong>
            <small>
              {selectedPromotionType.label} {promotionDays}일 x {selectedPromotionType.dailyFee.toLocaleString("ko-KR")}원
            </small>
          </div>

          <div className="promotion-period-grid">
            <label>
              시작일
              <input
                required
                min={earliestStartDate}
                type="date"
                value={form.startDate}
                onChange={(event) => updateForm("startDate", event.target.value)}
              />
            </label>
            <label>
              종료일
              <input
                required
                min={earliestStartDate}
                type="date"
                value={form.endDate}
                onChange={(event) => updateForm("endDate", event.target.value)}
              />
            </label>
            <button className="promotion-period-check-button" type="button" onClick={() => void handleCheckPeriod()}>
              기간 가능 여부 조회
            </button>
          </div>
          {periodMessage && <p className="promotion-form-message">{periodMessage}</p>}

          <button type="submit">프로모션 초안 등록</button>
          {submitMessage && (
            <p className="promotion-form-message" role="status">
              {submitMessage}
            </p>
          )}
        </form>
      </section>

      {isGuidelineOpen && <PromotionGuidelineModal onClose={() => setIsGuidelineOpen(false)} />}
      {isRegistrationBlockedOpen && (
        <PromotionRegistrationBlockedModal onClose={() => setIsRegistrationBlockedOpen(false)} />
      )}
      {periodValidationModalMessage && (
        <PromotionPeriodValidationModal
          message={periodValidationModalMessage}
          onClose={() => setPeriodValidationModalMessage("")}
        />
      )}
      {isConfirmOpen && (
        <PromotionRegisterConfirmModal
          notice={getRegisterNotice(form.type, promotionDays)}
          availability={availability}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={() => void handleConfirmSubmit()}
        />
      )}
    </SiteLayout>
  );
}
