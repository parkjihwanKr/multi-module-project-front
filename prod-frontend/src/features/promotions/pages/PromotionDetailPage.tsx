import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import { getMyPromotions } from "../api/getMyPromotions";
import type { GetPromotionResponse } from "../types";

const statusLabels: Record<string, string> = {
  REQUESTED: "프로모션 초안 전달",
  PAYMENT_PENDING: "프로모션 결제 대기 중",
  SCHEDULED: "예정 중",
  ACTIVE: "진행중",
  ENDED: "프로모션 기간 종료",
  COMPLETED: "기간 만료",
  REVIEW_PENDING: "심사중",
  REJECTED: "반려",
  CANCELLED: "취소",
};

const typeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

export default function PromotionDetailPage() {
  const { promotionId } = useParams();
  const [promotion, setPromotion] = useState<GetPromotionResponse | null>(null);

  useEffect(() => {
    void getMyPromotions().then((promotions) => {
      setPromotion(promotions.find((item) => item.id === promotionId) ?? null);
    });
  }, [promotionId]);

  return (
    <SiteLayout>
      <section className="promotion-detail-page" aria-labelledby="promotion-detail-title">
        <Link className="promotion-detail-back-link" to="/promotions/my">
          나의 프로모션으로 돌아가기
        </Link>
        {promotion ? (
          <article className="promotion-detail-card">
            <header>
              <span>{typeLabels[promotion.type] ?? promotion.type}</span>
              <strong>{statusLabels[promotion.status] ?? promotion.status}</strong>
            </header>
            <h1 id="promotion-detail-title">{promotion.title}</h1>
            <p>{promotion.description}</p>
            <dl>
              <div>
                <dt>상품 명</dt>
                <dd>{promotion.productId}</dd>
              </div>
              <div>
                <dt>비용</dt>
                <dd>{Number(promotion.promotionFee).toLocaleString("ko-KR")}원</dd>
              </div>
              <div>
                <dt>프로모션 기간</dt>
                <dd>
                  {formatDate(promotion.startAt)} - {formatDate(promotion.endAt)}
                </dd>
              </div>
              <div>
                <dt>생성일</dt>
                <dd>{formatDate(promotion.createdAt)}</dd>
              </div>
            </dl>
          </article>
        ) : (
          <article className="promotion-detail-card">
            <h1 id="promotion-detail-title">프로모션을 찾을 수 없습니다</h1>
            <p>목록에서 다시 확인해주세요.</p>
          </article>
        )}
      </section>
    </SiteLayout>
  );
}

function formatDate(value: string | null): string {
  if (!value) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .format(new Date(value))
    .replace(/\.$/, "");
}
