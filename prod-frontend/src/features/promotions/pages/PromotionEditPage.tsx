import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import promotionTagIcon from "../../../asset/icon/promotion/promotion-tag.svg";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { getMyPromotions } from "../api/getMyPromotions";
import { patchPromotion } from "../api/patchPromotion";
import type { GetPromotionResponse } from "../types";

const typeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

export default function PromotionEditPage() {
  const navigate = useNavigate();
  const { promotionId } = useParams();
  const [promotion, setPromotion] = useState<GetPromotionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
        endAt: toEndAtIsoInstant(form.endDate),
        promotionFee: form.promotionFee,
        startAt: toStartAtIsoInstant(form.startDate),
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

            <FormSection number={2} title="대상 상품">
              <div className="promotion-create-product-preview">
                <img src={promotionTagIcon} alt="" aria-hidden="true" />
                <div>
                  <strong>{promotion.productId}</strong>
                  <span>{formatPromotionType(promotion.type)}</span>
                </div>
                <span className="promotion-create-selected-count">고정</span>
              </div>
            </FormSection>

            <FormSection number={3} title="프로모션 기간">
              <div className="promotion-create-period">
                <label>
                  <span>
                    시작일 <b>*</b>
                  </span>
                  <input
                    required
                    type="date"
                    value={form.startDate}
                    onChange={(event) => updateForm("startDate", event.target.value)}
                  />
                </label>
                <span>~</span>
                <label>
                  <span>
                    종료일 <b>*</b>
                  </span>
                  <input
                    required
                    type="date"
                    value={form.endDate}
                    onChange={(event) => updateForm("endDate", event.target.value)}
                  />
                </label>
              </div>
            </FormSection>

            <FormSection number={4} title="예산 설정">
              <div className="promotion-budget-settings">
                <div>
                  <span>총 예상 비용</span>
                  <strong>{Number(form.promotionFee || 0).toLocaleString("ko-KR")}원</strong>
                </div>
              </div>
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
                  <dd>{formatPromotionType(promotion.type)}</dd>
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
              {isSubmitting ? "수정 중" : "수정 완료"}
            </button>
            {submitMessage && (
              <p className="promotion-form-message" role="status">
                {submitMessage}
              </p>
            )}
          </aside>
        </form>
      </section>
    </SiteLayout>
  );
}

function formatPromotionType(type: string): string {
  return typeLabels[type] ?? type;
}

function formatPromotionPeriod(startDate: string, endDate: string, days: number): string {
  if (!startDate || !endDate) {
    return "입력 전";
  }

  return `${startDate.replaceAll("-", ".")}.~${endDate.replaceAll("-", ".")}.(${days}일)`;
}

function toDateInputValue(value: string): string {
  return value ? value.slice(0, 10) : "";
}

function toStartAtIsoInstant(value: string): string {
  return new Date(`${value}T00:00:00+09:00`).toISOString();
}

function toEndAtIsoInstant(value: string): string {
  return new Date(`${value}T23:59:59+09:00`).toISOString();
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
