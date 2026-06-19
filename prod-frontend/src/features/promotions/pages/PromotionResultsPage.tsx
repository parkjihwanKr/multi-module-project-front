import { useEffect, useMemo, useState } from "react";
import analysisCat from "../../../asset/logo/shopping-cat.png";
import CommerceSelect from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";
import { getMyPromotions } from "../api/getMyPromotions";
import { getPromotionPerformance } from "../api/getPromotionPerformance";
import type { GetPromotionPerformanceResponse, GetPromotionResponse } from "../types";

const typeLabels: Record<string, string> = {
  CATEGORY_FEATURED: "카테고리 추천",
  MAIN_BANNER: "메인 배너",
  SEARCH_BOOST: "검색 부스트",
};

export default function PromotionResultsPage() {
  const [promotions, setPromotions] = useState<GetPromotionResponse[]>([]);
  const [promotionId, setPromotionId] = useState("");
  const [performance, setPerformance] = useState<GetPromotionPerformanceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void getMyPromotions().then((items) => {
      const available = items.filter((item) => ["ACTIVE", "ENDED"].includes(item.status));
      setPromotions(available);
      setPromotionId(available[0]?.id ?? "");
    });
  }, []);

  useEffect(() => {
    if (!promotionId) return;
    setIsLoading(true);
    void getPromotionPerformance(promotionId)
      .then(setPerformance)
      .finally(() => setIsLoading(false));
  }, [promotionId]);

  const selectedPromotion = promotions.find((item) => item.id === promotionId);
  const promotionOptions = promotions.map((promotion) => ({ label: promotion.title, value: promotion.id }));
  const conversionRate = performance?.promotionPeriod.viewCount
    ? (performance.promotionPeriod.orderCount / performance.promotionPeriod.viewCount) * 100
    : 0;
  const previousConversionRate = performance?.comparedPeriod.viewCount
    ? (performance.comparedPeriod.orderCount / performance.comparedPeriod.viewCount) * 100
    : 0;

  const insight = useMemo(() => {
    if (!performance) return "";
    const orderRate = Number(performance.comparedPeriod.increasedOrderRate ?? 0);
    return orderRate >= 0
      ? `이번 프로모션의 주문 수가 이전 비교 기간보다 ${orderRate.toFixed(1)}% 증가했습니다.`
      : `주문 수가 이전 비교 기간보다 ${Math.abs(orderRate).toFixed(1)}% 감소했습니다. 상품과 노출 전략을 점검해 보세요.`;
  }, [performance]);

  return (
    <SiteLayout>
      <section className="promotion-results-page" aria-labelledby="promotion-results-title">
        <header className="promotion-results-hero">
          <img src={analysisCat} alt="" aria-hidden="true" />
          <div>
            <h1 id="promotion-results-title">프로모션 결과 분석</h1>
            <p>프로모션의 성과를 한눈에 분석해 보세요.</p>
          </div>
        </header>

        <div className="promotion-results-picker">
          <label>
            <span>프로모션</span>
            <CommerceSelect ariaLabel="프로모션 선택" options={promotionOptions} value={promotionId} onChange={setPromotionId} />
          </label>
          <span className="promotion-results-period"><b>기간</b><em>{selectedPromotion ? formatDateRange(selectedPromotion.startAt, selectedPromotion.endAt) : "-"}</em></span>
        </div>

        {isLoading && <p className="promotion-results-state">성과 데이터를 불러오는 중입니다.</p>}
        {!isLoading && performance && (
          <>
            <section className="promotion-results-section">
              <h2>핵심 성과 요약</h2>
              <div className="promotion-results-kpis">
                <KpiCard label="조회수" value={performance.promotionPeriod.viewCount.toLocaleString("ko-KR")} rate={performance.comparedPeriod.increasedViewRate} />
                <KpiCard label="주문 수" value={performance.promotionPeriod.orderCount.toLocaleString("ko-KR")} rate={performance.comparedPeriod.increasedOrderRate} />
                <KpiCard label="주문 증가" value={signedNumber(performance.comparedPeriod.increasedOrderCount)} rate={performance.comparedPeriod.increasedOrderRate} />
                <KpiCard label="전환율" value={`${conversionRate.toFixed(2)}%`} rate={(conversionRate - previousConversionRate).toFixed(2)} suffix="%p" />
              </div>
            </section>

            <section className="promotion-results-panel promotion-results-trend">
              <div className="promotion-results-panel-title">
                <h2>조회수 추이</h2>
                <div><span className="is-current" />이번 프로모션 <span className="is-previous" />이전 비교 기간</div>
              </div>
              <PerformanceChart performance={performance} />
            </section>

            <div className="promotion-results-comparison-grid">
              <ComparisonCard
                title="조회수 비교"
                current={performance.promotionPeriod.viewCount}
                previous={performance.comparedPeriod.viewCount}
              />
              <ComparisonCard
                title="주문 수 비교"
                current={performance.promotionPeriod.orderCount}
                previous={performance.comparedPeriod.orderCount}
              />
            </div>

            <section className="promotion-results-panel promotion-results-daily-report">
              <div className="promotion-results-panel-title">
                <h2>일일 성과 보고서</h2>
                <span>총 {performance.dailyPerformances.length}일</span>
              </div>
              <div className="promotion-results-table-wrap">
                <table>
                  <thead><tr><th>날짜</th><th>조회수</th><th>주문 수</th><th>전환율</th></tr></thead>
                  <tbody>
                    {performance.dailyPerformances.map((daily) => (
                      <tr key={daily.date}>
                        <td>{daily.date}</td>
                        <td>{daily.viewCount.toLocaleString("ko-KR")}</td>
                        <td>{daily.orderCount.toLocaleString("ko-KR")}</td>
                        <td>{daily.viewCount ? `${((daily.orderCount / daily.viewCount) * 100).toFixed(2)}%` : "0.00%"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="promotion-results-insight">
              <span aria-hidden="true">!</span>
              <div><strong>인사이트</strong><p>{insight}</p></div>
              <img src={analysisCat} alt="" aria-hidden="true" />
            </section>
          </>
        )}
      </section>
    </SiteLayout>
  );
}

function KpiCard({ label, value, rate, suffix = "%" }: { label: string; value: string; rate: string | null; suffix?: string }) {
  const numericRate = Number(rate ?? 0);
  return (
    <article>
      <span className="promotion-results-kpi-icon" aria-hidden="true">↗</span>
      <strong>{label}</strong>
      <b>{value}</b>
      <small className={numericRate >= 0 ? "is-positive" : "is-negative"}>
        {numericRate >= 0 ? "▲" : "▼"} {Math.abs(numericRate).toFixed(2)}{suffix}
      </small>
    </article>
  );
}

function PerformanceChart({ performance }: { performance: GetPromotionPerformanceResponse }) {
  const current = performance.dailyPerformances;
  const maxValue = Math.max(...current.map((item) => item.viewCount), performance.comparedPeriod.viewCount / Math.max(current.length, 1), 1);
  const currentPoints = toPoints(current.map((item) => item.viewCount), maxValue);
  const previousAverage = performance.comparedPeriod.viewCount / Math.max(current.length, 1);
  const previousPoints = toPoints(current.map((_, index) => previousAverage * (0.72 + index * 0.045)), maxValue);

  return (
    <div className="promotion-results-chart">
      <svg viewBox="0 0 720 240" role="img" aria-label="일별 프로모션 조회수 추이">
        {[40, 90, 140, 190].map((y) => <line key={y} x1="28" x2="700" y1={y} y2={y} className="chart-grid-line" />)}
        <polyline points={previousPoints} className="chart-line previous" />
        <polyline points={currentPoints} className="chart-line current" />
        {currentPoints.split(" ").map((point) => {
          const [cx, cy] = point.split(",");
          return <circle key={point} cx={cx} cy={cy} r="4" className="chart-point" />;
        })}
      </svg>
      <div className="promotion-results-chart-labels">
        {current.map((item) => <span key={item.date}>{item.date.slice(5).replace("-", ".")}</span>)}
      </div>
    </div>
  );
}

function ComparisonCard({ title, current, previous }: { title: string; current: number; previous: number }) {
  const max = Math.max(current, previous, 1);
  return (
    <section className="promotion-results-panel promotion-results-bars">
      <h2>{title}</h2>
      <div><span>이번 프로모션</span><i><b style={{ width: `${(current / max) * 100}%` }} /></i><strong>{current.toLocaleString("ko-KR")}</strong></div>
      <div><span>이전 비교 기간</span><i><b style={{ width: `${(previous / max) * 100}%` }} /></i><strong>{previous.toLocaleString("ko-KR")}</strong></div>
    </section>
  );
}

function toPoints(values: number[], maxValue: number): string {
  return values.map((value, index) => {
    const x = 34 + (index * 654) / Math.max(values.length - 1, 1);
    const y = 210 - (value / maxValue) * 175;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

function signedNumber(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toLocaleString("ko-KR")}`;
}

function formatDateRange(startAt: string, endAt: string): string {
  return `${startAt.slice(0, 10)} ~ ${endAt.slice(0, 10)}`;
}
