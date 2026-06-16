import { useState } from "react";
import { useNavigate } from "react-router-dom";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { products } from "../../products/constants/mockProducts";
import PromotionGuidelineModal from "../components/PromotionGuidelineModal";
import PromotionPeriodValidationModal from "../components/PromotionPeriodValidationModal";
import PromotionRegistrationBlockedModal from "../components/PromotionRegistrationBlockedModal";
import PromotionTermsAgreementModal from "../components/PromotionTermsAgreementModal";
import PromotionTypeSelector from "../components/PromotionTypeSelector";
import { getRegisterNotice, usePromotionCreateForm } from "../hooks/usePromotionCreateForm";

export default function PromotionCreatePage() {
  const navigate = useNavigate();
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const {
    availability,
    earliestStartDate,
    form,
    handleAgreeTermsSubmit,
    handleCheckPeriod,
    handleSubmit,
    isRegistrationBlockedOpen,
    isTermsAgreementOpen,
    periodAvailabilityModalMessage,
    periodMessage,
    periodValidationModalMessage,
    promotionDays,
    promotionFee,
    registrationErrorModalMessage,
    selectedPromotionType,
    setIsRegistrationBlockedOpen,
    setIsTermsAgreementOpen,
    setPeriodAvailabilityModalMessage,
    setPeriodValidationModalMessage,
    setRegistrationErrorModalMessage,
    submitMessage,
    updateEndDate,
    updateForm,
    updateStartDate,
  } = usePromotionCreateForm();

  const previewTitle = form.title.trim() || "프로모션 제목을 입력해 주세요";
  const previewDescription = form.description.trim() || "등록할 프로모션의 혜택과 특징을 소개해 주세요.";
  const myProducts = products.filter((product) => product.kind === "product").slice(0, 12);
  const selectedProducts = myProducts.filter((product) => form.productIds.includes(product.id));
  const toggleProduct = (productId: string) => {
    updateForm(
      "productIds",
      form.productIds.includes(productId)
        ? form.productIds.filter((id) => id !== productId)
        : [...form.productIds, productId],
    );
  };

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="promotion-form-title">
        <header className="promotion-create-header">
          <div>
            <p>프로모션 &gt; 프로모션 등록</p>
            <div className="promotion-create-title-row">
              <h1 id="promotion-form-title">프로모션 등록</h1>
              <button
                type="button"
                className="promotion-create-title-guide"
                aria-label="프로모션 등록 가이드 보기"
                onClick={() => setIsGuidelineOpen(true)}
              >
                <img src={guidelineIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field">
                <span>프로모션명 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <input
                    maxLength={80}
                    placeholder="프로모션 제목을 입력하세요"
                    value={form.title}
                    onChange={(event) => updateForm("title", event.target.value)}
                  />
                  <small>{form.title.length} / 80</small>
                </div>
              </label>
              <label className="promotion-create-field">
                <span>설명 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <textarea
                    required
                    maxLength={1000}
                    placeholder="프로모션 설명을 입력하세요"
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    rows={4}
                  />
                  <small>{form.description.length} / 1000</small>
                </div>
              </label>
            </FormSection>

            <FormSection number={2} title="대상 상품 선택">
              <div className="promotion-create-product-toolbar">
                <span>상품 명 <b>*</b></span>
                <strong>{selectedProducts.length}개 선택</strong>
              </div>
              <div className="promotion-create-product-options" role="group" aria-label="나의 상품 다중 선택">
                {myProducts.map((product) => {
                  const isSelected = form.productIds.includes(product.id);
                  return (
                    <button
                      key={product.id}
                      type="button"
                      className={isSelected ? "is-selected" : undefined}
                      aria-pressed={isSelected}
                      onClick={() => toggleProduct(product.id)}
                    >
                      <span className="promotion-create-product-check" aria-hidden="true">{isSelected ? "✓" : ""}</span>
                      <span><strong>{product.title}</strong><small>{product.tag} · {product.id}</small></span>
                    </button>
                  );
                })}
              </div>
              <div className="promotion-create-product-preview">
                <img src={shoppingCat} alt="" aria-hidden="true" />
                <div>
                  <strong>{selectedProducts.length ? selectedProducts.map((product) => product.title).join(", ") : "상품을 선택해 주세요"}</strong>
                  <span>{selectedProducts.length ? "선택한 상품별로 프로모션 등록 요청이 생성됩니다." : "나의 상품 목록에서 여러 상품을 선택할 수 있습니다."}</span>
                </div>
                <span className="promotion-create-selected-count">{selectedProducts.length ? `${selectedProducts.length}개 선택` : "선택 전"}</span>
              </div>
            </FormSection>

            <FormSection number={3} title="노출 유형 및 혜택 설정">
              <PromotionTypeSelector selectedType={form.type} onSelect={(type) => updateForm("type", type)} />
              <div className="promotion-create-benefit-grid">
                <div>
                  <span>예상 할인율</span>
                  <strong>15%</strong>
                  <small>프로모션 미리보기용 혜택</small>
                </div>
                <div>
                  <span>최대 할인 금액</span>
                  <strong>10,000원</strong>
                  <small>상품 1개당 최대 혜택</small>
                </div>
              </div>
            </FormSection>

            <FormSection number={4} title="프로모션 기간">
              <div className="promotion-create-period">
                <label>
                  <span>시작일 <b>*</b></span>
                  <input
                    required
                    min={earliestStartDate}
                    type="date"
                    value={form.startDate}
                    onChange={(event) => updateStartDate(event.target.value)}
                  />
                </label>
                <span>~</span>
                <label>
                  <span>종료일 <b>*</b></span>
                  <input
                    required
                    min={earliestStartDate}
                    type="date"
                    value={form.endDate}
                    onChange={(event) => updateEndDate(event.target.value)}
                  />
                </label>
                <button type="button" onClick={() => void handleCheckPeriod()}>
                  기간 확인
                </button>
              </div>
              <p className="promotion-create-help">월요일부터 일요일까지 1주 단위로 등록할 수 있습니다.</p>
              {periodMessage && <p className="promotion-form-message">{periodMessage}</p>}
            </FormSection>

            <FormSection number={5} title="예산 설정">
              <div className="promotion-budget-settings">
                <div>
                  <span>총 예상 비용</span>
                  <strong>{promotionFee.toLocaleString("ko-KR")}원</strong>
                </div>
              </div>
            </FormSection>
          </div>

          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>프로모션 요약 <span aria-hidden="true"></span></h2>
              <dl>
                <div><dt>프로모션 명</dt><dd>{form.title.trim() || "입력 전"}</dd></div>
                <div><dt>설명</dt><dd>{form.description.trim() || "입력 전"}</dd></div>
                <div><dt>노출 유형</dt><dd>{selectedPromotionType.label}</dd></div>
                <div><dt>적용 상품</dt><dd>{selectedProducts.length ? `${selectedProducts.length}개 상품` : "선택 전"}</dd></div>
                <div><dt>진행 기간</dt><dd>{formatPromotionPeriod(form.startDate, form.endDate, promotionDays)}</dd></div>
                <div><dt>총 예상 비용</dt><dd>{promotionFee.toLocaleString("ko-KR")}원</dd></div>
              </dl>
              <p className="promotion-create-notice">프로모션은 검토 후 노출됩니다. 검토는 영업일 기준 최대 1일 소요될 수 있습니다.</p>
            </section>
            <button type="submit" className="promotion-create-submit">등록 신청</button>
            {submitMessage && <p className="promotion-form-message" role="status">{submitMessage}</p>}
          </aside>
        </form>
      </section>

      {isGuidelineOpen && <PromotionGuidelineModal onClose={() => setIsGuidelineOpen(false)} />}
      {isRegistrationBlockedOpen && <PromotionRegistrationBlockedModal onClose={() => setIsRegistrationBlockedOpen(false)} />}
      {periodValidationModalMessage && <PromotionPeriodValidationModal message={periodValidationModalMessage} onClose={() => setPeriodValidationModalMessage("")} />}
      {periodAvailabilityModalMessage && <PromotionPeriodValidationModal message={periodAvailabilityModalMessage} onClose={() => setPeriodAvailabilityModalMessage("")} />}
      {registrationErrorModalMessage && <PromotionPeriodValidationModal message={registrationErrorModalMessage} onClose={() => setRegistrationErrorModalMessage("")} />}
      {isTermsAgreementOpen && (
        <PromotionTermsAgreementModal
          notice={getRegisterNotice(form.type, promotionDays)}
          availability={availability}
          onClose={() => setIsTermsAgreementOpen(false)}
          onAgree={(termsAgreed) => {
            void handleAgreeTermsSubmit(termsAgreed).then((isSuccess) => {
              if (isSuccess) navigate("/promotions/my");
            });
          }}
        />
      )}
    </SiteLayout>
  );
}

function formatPromotionPeriod(startDate: string, endDate: string, days: number): string {
  const format = (value: string) => value.replaceAll("-", ".");
  return `${format(startDate)}.~${format(endDate)}.(${days}일)`;
}
