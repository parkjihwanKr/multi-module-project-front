import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import PromotionScheduleModal from "../components/PromotionScheduleModal";
import PromotionTypeSelector from "../components/PromotionTypeSelector";
import { getMyPromotions } from "../api/getMyPromotions";
import { patchPromotion } from "../api/patchPromotion";
import { getPromotionTypeOption } from "../constants/promotionCreate";
import type { GetPromotionResponse, PromotionType } from "../types";
import { toKoreaDateInputValue, toKoreaIsoInstant, toKoreaUtcInstant } from "../utils/koreaTime";

export default function PromotionEditPage() {
  const navigate = useNavigate();
  const { promotionId } = useParams();
  const [promotion, setPromotion] = useState<GetPromotionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [form, setForm] = useState({
    description: "",
    endDate: "",
    promotionFee: "",
    startDate: "",
    title: "",
  });

  useEffect(() => {
    void getMyPromotions().then((items) => {
      const foundPromotion = items.find((item) => item.id === promotionId) ?? null;
      setPromotion(foundPromotion);
      setIsLoading(false);

      if (foundPromotion) {
        setForm({
          description: foundPromotion.description,
          endDate: toDateInputValue(foundPromotion.endAt),
          promotionFee: foundPromotion.promotionFee,
          startDate: toDateInputValue(foundPromotion.startAt),
          title: foundPromotion.title,
        });
      }
    });
  }, [promotionId]);

  const promotionDays = useMemo(() => countPromotionDays(form.startDate, form.endDate), [form.endDate, form.startDate]);
  const promotionType = (promotion?.type ?? "MAIN_BANNER") as PromotionType;
  const selectedPromotionType = getPromotionTypeOption(promotionType);

  const updateForm = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!promotionId || !promotion) {
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      await patchPromotion(promotionId, {
        description: form.description.trim(),
        ...(form.startDate !== toDateInputValue(promotion.startAt) || form.endDate !== toDateInputValue(promotion.endAt) ? {
          endAt: promotionType === "TIME_SALE" ? toKoreaUtcInstant(form.startDate, "17:15:00") : toEndAtIsoInstant(form.endDate),
          startAt: promotionType === "TIME_SALE" ? toKoreaUtcInstant(form.startDate, "16:30:00") : toStartAtIsoInstant(form.startDate),
        } : {}),
        promotionFee: promotionType === "TIME_SALE" ? "1000" : form.promotionFee,
        status: editablePromotionStatus(promotion.status),
        title: form.title.trim(),
      });
      navigate("/promotions/my");
    } catch {
      setSubmitMessage("프로모션 수정에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <SiteLayout>
        <section className="promotion-create-page">
          <p className="promotion-form-message">프로모션 정보를 불러오는 중입니다.</p>
        </section>
      </SiteLayout>
    );
  }

  if (!promotion) {
    return (
      <SiteLayout>
        <section className="promotion-create-page">
          <p className="promotion-form-message">수정할 프로모션을 찾을 수 없습니다.</p>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="promotion-edit-title">
        <header className="promotion-create-header">
          <div>
            <p>프로모션 &gt; 나의 프로모션 &gt; 수정</p>
            <div className="promotion-create-title-row">
              <h1 id="promotion-edit-title">프로모션 수정</h1>
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field">
                <span>
                  프로모션명 <b>*</b>
                </span>
                <div className="promotion-create-input-count">
                  <input
                    required
                    maxLength={80}
                    value={form.title}
                    onChange={(event) => updateForm("title", event.target.value)}
                  />
                  <small>{form.title.length} / 80</small>
                </div>
              </label>
              <label className="promotion-create-field">
                <span>
                  설명 <b>*</b>
                </span>
                <div className="promotion-create-input-count">
                  <textarea
                    required
                    maxLength={1000}
                    rows={4}
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                  />
                  <small>{form.description.length} / 1000</small>
                </div>
              </label>
            </FormSection>

            <FormSection number={2} title="대상 상품 선택">
              <div className="promotion-create-product-toolbar">
                <span>상품 명 <b>*</b></span>
                <strong>1개 선택</strong>
              </div>
              <div className="promotion-create-product-options" aria-label="수정할 프로모션 대상 상품">
                <button type="button" className="is-selected" disabled>
                  <span className="promotion-create-product-check" aria-hidden="true">✓</span>
                  <span><strong>{promotion.productId}</strong><small>{promotion.productId}</small></span>
                </button>
              </div>
              <p className="promotion-create-help">대상 상품은 수정할 수 없습니다.</p>
            </FormSection>

            <FormSection number={3} title="노출 유형 및 혜택 설정">
              <PromotionTypeSelector selectedType={promotionType} onSelect={() => {}} disabled />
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
              {promotionType === "TIME_SALE" ? (<input type="date" min={toKoreaDateInputValue(new Date())} value={form.startDate} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value, endDate: event.target.value, promotionFee: "1000" }))} />) : (<div className="promotion-create-period">
                <div className="promotion-create-period-selected">
                  {formatPromotionPeriod(form.startDate, form.endDate, promotionDays)}
                </div>
                <button type="button" onClick={() => setIsScheduleModalOpen(true)}>스케줄 확인</button>
              </div>)}
              <p className="promotion-create-help">월요일부터 일요일까지 1주 단위로 수정할 수 있습니다.</p>
            </FormSection>

          </div>

          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>
                프로모션 요약 <span aria-hidden="true"></span>
              </h2>
              <dl>
                <div>
                  <dt>프로모션명</dt>
                  <dd>{form.title.trim() || "입력 전"}</dd>
                </div>
                <div>
                  <dt>설명</dt>
                  <dd>{form.description.trim() || "입력 전"}</dd>
                </div>
                <div>
                  <dt>노출 유형</dt>
                  <dd>{selectedPromotionType.label}</dd>
                </div>
                <div>
                  <dt>적용 상품</dt>
                  <dd>{promotion.productId}</dd>
                </div>
                <div>
                  <dt>진행 기간</dt>
                  <dd>{formatPromotionPeriod(form.startDate, form.endDate, promotionDays)}</dd>
                </div>
                <div>
                  <dt>총 예상 비용</dt>
                  <dd>{Number(form.promotionFee || 0).toLocaleString("ko-KR")}원</dd>
                </div>
              </dl>
            </section>
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting}>
              {isSubmitting ? "프로모션 수정 중" : "프로모션 수정"}
            </button>
            {submitMessage && (
              <p className="promotion-form-message" role="status">
                {submitMessage}
              </p>
            )}
          </aside>
        </form>
        {isScheduleModalOpen && (
          <PromotionScheduleModal
            startDate={form.startDate}
            endDate={form.endDate}
            type={promotionType}
            earliestStartDate={toKoreaDateInputValue(new Date())}
            onClose={() => setIsScheduleModalOpen(false)}
            onSelectPeriod={(startDate, endDate) => {
              setForm((current) => ({ ...current, startDate, endDate }));
              setIsScheduleModalOpen(false);
            }}
          />
        )}
      </section>
    </SiteLayout>
  );
}

function editablePromotionStatus(status: string):
  | "DRAFT_SUBMITTED"
  | "DRAFT_REJECTED"
  | "FINALS_REQUESTER_REJECTED"
  | "FINALS_ADMIN_REJECTED" {
  if (status === "DRAFT_REJECTED"
      || status === "FINALS_REQUESTER_REJECTED"
      || status === "FINALS_ADMIN_REJECTED") {
    return status;
  }
  return "DRAFT_SUBMITTED";
}

function formatPromotionPeriod(startDate: string, endDate: string, days: number): string {
  if (!startDate || !endDate) {
    return "입력 전";
  }

  return `${startDate.replaceAll("-", ".")}.~${endDate.replaceAll("-", ".")}.(${days}일)`;
}

function toDateInputValue(value: string): string {
  return value ? toKoreaDateInputValue(value) : "";
}

function toStartAtIsoInstant(value: string): string {
  return toKoreaIsoInstant(value, "00:00:00");
}

function toEndAtIsoInstant(value: string): string {
  return toKoreaIsoInstant(value, "23:59:00");
}

function countPromotionDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = end.getTime() - start.getTime();

  if (diff < 0) {
    return 0;
  }

  return Math.floor(diff / 86400000) + 1;
}
