import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import promotionTagIcon from "../../../asset/icon/promotion/promotion-tag.svg";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { getMyPromotions } from "../api/getMyPromotions";
import { refundPromotion } from "../api/refundPromotion";
import type { GetPromotionResponse } from "../types";

const typeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

export default function PromotionRefundPage() {
  const navigate = useNavigate();
  const { promotionId } = useParams();
  const [promotion, setPromotion] = useState<GetPromotionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    void getMyPromotions().then((items) => {
      setPromotion(items.find((item) => item.id === promotionId) ?? null);
      setIsLoading(false);
    });
  }, [promotionId]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!promotionId) {
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      await refundPromotion(promotionId);
      navigate("/promotions/my");
    } catch {
      setSubmitMessage("프로모션 환불 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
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
          <p className="promotion-form-message">환불할 프로모션을 찾을 수 없습니다.</p>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="promotion-create-page" aria-labelledby="promotion-refund-title">
        <header className="promotion-create-header">
          <div>
            <p>프로모션 &gt; 나의 프로모션 &gt; 환불</p>
            <div className="promotion-create-title-row">
              <h1 id="promotion-refund-title">프로모션 환불</h1>
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="환불 대상">
              <div className="promotion-create-product-preview">
                <img src={promotionTagIcon} alt="" aria-hidden="true" />
                <div>
                  <strong>{promotion.title}</strong>
                  <span>{promotion.productId}</span>
                </div>
                <span className="promotion-create-selected-count">{formatPromotionType(promotion.type)}</span>
              </div>
            </FormSection>

            <FormSection number={2} title="프로모션 정보">
              <div className="promotion-budget-settings">
                <div>
                  <span>현재 상태</span>
                  <strong>{promotion.status}</strong>
                </div>
                <div>
                  <span>프로모션 비용</span>
                  <strong>{Number(promotion.promotionFee || 0).toLocaleString("ko-KR")}원</strong>
                </div>
              </div>
            </FormSection>

            <FormSection number={3} title="환불 사유">
              <label className="promotion-create-field">
                <span>사유</span>
                <div className="promotion-create-input-count">
                  <textarea
                    maxLength={32}
                    rows={4}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                  <small>{reason.length} / 32</small>
                </div>
              </label>
            </FormSection>
          </div>

          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>
                환불 요약 <span aria-hidden="true"></span>
              </h2>
              <dl>
                <div>
                  <dt>프로모션명</dt>
                  <dd>{promotion.title}</dd>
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
                  <dt>프로모션 비용</dt>
                  <dd>{Number(promotion.promotionFee || 0).toLocaleString("ko-KR")}원</dd>
                </div>
                <div>
                  <dt>환불 사유</dt>
                  <dd>{reason.trim() || "입력 전"}</dd>
                </div>
              </dl>
            </section>
            <button type="submit" className="promotion-create-submit" disabled={isSubmitting}>
              {isSubmitting ? "요청 중" : "환불 요청"}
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
