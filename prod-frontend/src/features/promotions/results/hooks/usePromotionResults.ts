import { useEffect, useMemo, useState } from "react";
import { getMyPromotions } from "../../api/getMyPromotions";
import { getPromotionPerformance } from "../api/getPromotionPerformance";
import type { GetPromotionResponse } from "../../types";
import type { GetPromotionPerformanceResponse } from "../types/promotionPerformance";

export function usePromotionResults() {
  const [promotions, setPromotions] = useState<GetPromotionResponse[]>([]);
  const [promotionId, setPromotionId] = useState("");
  const [performance, setPerformance] = useState<GetPromotionPerformanceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => { let active = true; void getMyPromotions().then((items) => { if (!active) return; const available = items.filter((item) => ["ACTIVE", "ENDED"].includes(item.status)); setPromotions(available); setPromotionId(available[0]?.id ?? ""); }).catch(() => { if (active) setErrorMessage("프로모션 목록을 불러오지 못했습니다."); }).finally(() => { if (active) setIsLoading(false); }); return () => { active = false; }; }, []);
  useEffect(() => { if (!promotionId) { setPerformance(null); return; } let active = true; setIsLoading(true); setErrorMessage(""); void getPromotionPerformance(promotionId).then((response) => { if (active) setPerformance(response); }).catch(() => { if (active) setErrorMessage("프로모션 성과를 불러오지 못했습니다."); }).finally(() => { if (active) setIsLoading(false); }); return () => { active = false; }; }, [promotionId]);

  const selectedPromotion = promotions.find((item) => item.id === promotionId);
  const insight = useMemo(() => { if (!performance) return ""; const orderRate = Number(performance.comparedPeriod.increasedOrderRate ?? 0); return orderRate >= 0 ? `이번 프로모션의 주문 수가 이전 비교 기간보다 ${orderRate.toFixed(1)}% 증가했습니다.` : `주문 수가 이전 비교 기간보다 ${Math.abs(orderRate).toFixed(1)}% 감소했습니다. 상품과 노출 전략을 점검해 보세요.`; }, [performance]);
  return { errorMessage, insight, isLoading, performance, promotionId, promotions, selectedPromotion, setPromotionId };
}
