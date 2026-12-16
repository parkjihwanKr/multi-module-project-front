import SettlementPolicyNotice, { useSettlementPolicy } from "../../settlements/components/SettlementPolicyNotice";
import { CONTENT_TEXT_GUIDELINES } from "../../../constants/contentTextPolicy";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth";
import guidelineIcon from "../../../asset/icon/common/guideline.svg";
import FormSection from "../../../components/FormSection";
import ContentTextFeedback from "../../../components/ContentTextFeedback";
import SummaryPanel from "../../../components/SummaryPanel";
import CautionModal from "../../../common/CautionModal";
import SiteLayout from "../../../components/SiteLayout";
import { showStandardResponseSuccess } from "../../../components/StandardResponseSuccessModal";
import PromotionScheduleModal from "../components/PromotionScheduleModal";
import PromotionTermsAgreementModal from "../components/PromotionTermsAgreementModal";
import TimeSaleStockAllocationFields from "../components/TimeSaleStockAllocationFields";
import PromotionTypeSelector from "../components/PromotionTypeSelector";
import PromotionTargetProductSelector from "../components/PromotionTargetProductSelector";
import type { PromotionTargetCatalogType } from "../api/getPromotionTargetProducts";
import { getRegisterNotice, usePromotionCreateForm } from "../hooks/usePromotionCreateForm";
import { usePromotionTargetProducts } from "../hooks/usePromotionTargetProducts";

export default function PromotionCreatePage() {
  const policyAgreement = useSettlementPolicy();
  const navigate = useNavigate();
  const { authorize } = useAuth();
  const [isGuidelineOpen, setIsGuidelineOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [targetCatalogType, setTargetCatalogType] = useState<PromotionTargetCatalogType>("PRODUCT");
  const { products: myProducts, isLoading: isProductsLoading, message: productsMessage } =
    usePromotionTargetProducts(targetCatalogType);
  const {
    availability,
    confirmPeriod,
    earliestStartDate,
    form,
    handleAgreeTermsSubmit,
    handleSubmit,
    isPeriodConfirmed,
    isTermsAgreementOpen,
    promotionDays,
    promotionFee,
    selectedPromotionType,
    setIsTermsAgreementOpen,
    updateForm,
  } = usePromotionCreateForm();

  const selectedProducts = myProducts.filter((product) => form.productIds.includes(product.id));
  const toggleProduct = (productId: string) => {
    updateForm(
      "productIds",
      form.productIds.includes(productId)
        ? []
        : [productId],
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

        <form
          className="promotion-create-layout"
          onSubmit={(event) => handleSubmit(event, selectedProducts[0])}
        >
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
                <ContentTextFeedback value={form.title} fieldName="프로모션명" />
              </label>
              <label className="promotion-create-field">
                <span>설명 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <textarea
                    maxLength={1000}
                    placeholder="프로모션 설명을 입력하세요"
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    rows={4}
                  />
                  <small>{form.description.length} / 1000</small>
                </div>
                <ContentTextFeedback value={form.description} fieldName="설명" description />
              </label>
            </FormSection>

            <PromotionTargetProductSelector
              products={myProducts}
              selectedProductIds={form.productIds}
              isLoading={isProductsLoading}
              message={productsMessage}
              targetType={targetCatalogType}
              onTargetTypeChange={(type) => {
                setTargetCatalogType(type);
                updateForm("productIds", []);
              }}
              onToggle={toggleProduct}
            >
              {form.type === "TIME_SALE" && targetCatalogType !== "PRODUCT" ? (
                <label>판매 한도 (선택)
                  <input type="number" min="1" max="999999999" step="1" value={form.salesLimit}
                    onChange={(event) => updateForm("salesLimit", event.target.value)} />
                  <small>비워 두면 행사 종료 시각까지 판매합니다. 설정하면 해당 수량의 결제 완료 시 조기 종료합니다.</small>
                </label>
              ) : null}
              {form.type === "TIME_SALE" && targetCatalogType === "PRODUCT" && selectedProducts[0] ? (
                <>
                  <label>행사 판매가 (원, 선택)
                    <input type="number" min="1" max="999999999999" step="1" value={form.timeSaleUnitPrice}
                      onChange={(event) => updateForm("timeSaleUnitPrice", event.target.value)} />
                    <small>비워 두면 현재 상품 판매가를 사용합니다.</small>
                  </label>
                  <TimeSaleStockAllocationFields key={selectedProducts[0].id} productId={selectedProducts[0].id}
                    value={form.stockAllocations} onChange={(value) => updateForm("stockAllocations", value)} />
                </>
              ) : null}
            </PromotionTargetProductSelector>

            <FormSection number={3} title="노출 유형 및 혜택 설정">
              <PromotionTypeSelector selectedType={form.type} onSelect={(type) => updateForm("type", type)} />
              <div className="promotion-create-benefit-grid">
                <div>
                  <span>{form.type === "TIME_SALE" ? "행사 등록비" : "예상 할인율"}</span>
                  <strong>{form.type === "TIME_SALE" ? "1,000원" : "15%"}</strong>
                  <small>{form.type === "TIME_SALE" ? "상품별 고정 요금" : "프로모션 미리보기용 혜택"}</small>
                </div>
                <div>
                  <span>{form.type === "TIME_SALE" ? "판매 가격" : "최대 할인 금액"}</span>
                  <strong>{form.type === "TIME_SALE" ? "등록 상품 가격" : "10,000원"}</strong>
                  <small>{form.type === "TIME_SALE" ? "일반 판매는 계속 유지됩니다." : "상품 1개당 최대 혜택"}</small>
                </div>
              </div>
            </FormSection>

            <FormSection number={4} title="프로모션 기간">
              {form.type === "TIME_SALE" ? (
                <div className="promotion-create-field">
                  <span>행사 날짜</span>
                  <input type="date" min={earliestStartDate} value={form.startDate}
                    onChange={(event) => confirmPeriod(event.target.value, event.target.value)} />
                  <button type="button" onClick={() => confirmPeriod(form.startDate, form.startDate)}>날짜 확정</button>
                </div>
              ) : (<>
              <div className="promotion-create-period">
                <div className="promotion-create-period-selected">
                  {formatPromotionPeriod(form.startDate, form.endDate, promotionDays)}
                </div>
                <button type="button" onClick={() => setIsScheduleModalOpen(true)}>
                  스케줄 확인
                </button>
              </div>
              <p className="promotion-create-help">월요일부터 일요일까지 1주 단위로 등록할 수 있습니다.</p>
              </>)}
            </FormSection>
          </div>

          <aside className="promotion-create-sidebar">
            <SummaryPanel title="프로모션 요약" className="promotion-create-preview">
              <dl>
                <div><dt>프로모션 명</dt><dd>{form.title.trim() || "입력 전"}</dd></div>
                <div><dt>설명</dt><dd>{form.description.trim() || "입력 전"}</dd></div>
                <div><dt>노출 유형</dt><dd>{selectedPromotionType.label}</dd></div>
                <div><dt>적용 상품</dt><dd>{selectedProducts.length ? `${selectedProducts.length}개 상품` : "선택 전"}</dd></div>
                <div><dt>진행 기간</dt><dd>{formatPromotionPeriod(form.startDate, form.endDate, promotionDays)}</dd></div>
                <div><dt>총 예상 비용</dt><dd>{promotionFee.toLocaleString("ko-KR")}원</dd></div>
              </dl>
              <p className="promotion-create-notice">프로모션은 검토 후 노출됩니다. 검토는 영업일 기준 최대 1일 소요될 수 있습니다.</p>
            </SummaryPanel>
            <SettlementPolicyNotice agreement={policyAgreement} required={false} />
            <button type="submit" className="promotion-create-submit" disabled={!isPeriodConfirmed}>등록 신청</button>
          </aside>
        </form>
      </section>

      {isGuidelineOpen && <CautionModal title="프로모션 등록 가이드라인" items={[...CONTENT_TEXT_GUIDELINES, "프로모션 비용은 선택한 프로모션 타입과 기간 기준으로 자동 계산됩니다.", "기간은 월요일부터 일요일까지 일주일 단위로만 등록할 수 있습니다.", "시작 일시는 월요일 09:00, 종료 일시는 월요일 08:59로 고정됩니다.", "등록 후 심사 상태에 따라 실제 노출 여부가 결정됩니다."]} onClose={() => setIsGuidelineOpen(false)} />}
      {isScheduleModalOpen && (
        <PromotionScheduleModal
          startDate={form.startDate}
          endDate={form.endDate}
          type={form.type}
          earliestStartDate={earliestStartDate}
          onClose={() => setIsScheduleModalOpen(false)}
          onSelectPeriod={(startDate, endDate) => {
            confirmPeriod(startDate, endDate);
            setIsScheduleModalOpen(false);
          }}
        />
      )}
      {isTermsAgreementOpen && (
        <PromotionTermsAgreementModal
          notice={getRegisterNotice(form.type, promotionDays)}
          availability={availability}
          onClose={() => setIsTermsAgreementOpen(false)}
          onAgree={(termsAgreed) => {
            void authorize(() => handleAgreeTermsSubmit(
              termsAgreed, targetCatalogType, selectedProducts[0],
            )).then((isSuccess) => {
              if (isSuccess) {
                showStandardResponseSuccess("프로모션 등록 요청이 완료되었습니다.", () => navigate("/promotions/my"));
              }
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
