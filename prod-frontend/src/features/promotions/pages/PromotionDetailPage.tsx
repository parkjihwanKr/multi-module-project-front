import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import StatusBadge from "../../../components/StatusBadge";
import { getPromotion, type PromotionDetail } from "../api/getPromotion";
import { timeSalePurchaseError } from "../../orders/utils/timeSaleCheckout";
import { getMyPromotions } from "../api/getMyPromotions";
import PromotionFinalImagePreview from "../components/PromotionFinalImagePreview";

const typeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
  TIME_SALE: "타임세일",
};

export default function PromotionDetailPage() {
  const { promotionId } = useParams();
  const isMyPromotion = useLocation().pathname.startsWith("/promotions/my/");
  const [promotion, setPromotion] = useState<PromotionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let active = true;
    setPromotion(null);
    setIsLoading(true);
    setError("");
    const load = async () => {
      if (!promotionId) return null;
      if (!isMyPromotion) return getPromotion(promotionId);
      const value = (await getMyPromotions()).find((item) => item.id === promotionId);
      return value ? { ...value, targetId: value.productId } : null;
    };
    void load().then((value) => {
      if (active) setPromotion(value);
    }).catch(() => {
      if (active) setError("프로모션 상세 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }).finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [promotionId, isMyPromotion, attempt]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const purchaseError = promotion ? timeSalePurchaseError(promotion, promotion.targetId, now) : "";

  return (
    <SiteLayout>
      <section className="promotion-detail-page" aria-labelledby="promotion-detail-title">
        <Link className="promotion-detail-back-link" to={isMyPromotion ? "/promotions/my" : "/promotions/all"}>
          {isMyPromotion ? "나의 프로모션으로 돌아가기" : "프로모션 목록으로 돌아가기"}
        </Link>
        {isLoading ? <article className="promotion-detail-card"><h1 id="promotion-detail-title">프로모션 상세</h1><p role="status">프로모션을 불러오는 중입니다.</p></article> : error ? (
          <article className="promotion-detail-card"><h1 id="promotion-detail-title">프로모션 상세</h1><p role="alert">{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>다시 시도</button></article>
        ) : promotion ? (
          <article className="promotion-detail-card">
            <header>
              <span>{typeLabels[promotion.type] ?? promotion.type}</span>
              <StatusBadge status={promotion.status} />
            </header>
            <h1 id="promotion-detail-title">{promotion.title}</h1>
            {promotion.imageRef ? <PromotionFinalImagePreview imageRef={promotion.imageRef} mobileImageRef={promotion.mobileImageRef} /> : null}
            <p>{promotion.description}</p>
            <dl>
              <div>
                <dt>상품 명</dt>
                <dd>{promotion.targetName || promotion.targetId}</dd>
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
                <dd>{formatDate(promotion.createdAt ?? null)}</dd>
              </div>
            </dl>
            {promotion.type === "TIME_SALE" ? (
              <div>
                <p>행사 당일 16:30~17:15 · {promotion.targetType === "PRODUCT" ? "한 종류 최대 2개" : "디지털 아이템 1개"}</p>
                {purchaseError ? <p role="status">{purchaseError}</p> : (
                  <Link className="promotion-create-submit" to={`/checkout?${new URLSearchParams({
                    productId: promotion.targetId, targetType: promotion.targetType, quantity: "1", timeSalePromotionId: promotion.id,
                  }).toString()}`}>타임세일 구매하기</Link>
                )}
                <Link to={`/products/${encodeURIComponent(promotion.targetId)}`}>일반 판매 상품 보기</Link>
              </div>
            ) : null}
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
  if (Number.isNaN(new Date(value).getTime())) return "-";
  return new Intl.DateTimeFormat("ko-KR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  })
    .format(new Date(value))
    .replace(/\.$/, "");
}
