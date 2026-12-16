import analysisCat from "../../../../asset/logo/shopping-cat.png";
import CommerceSelect from "../../../../components/CommerceSelect";
import SiteLayout from "../../../../components/SiteLayout";
import { ComparisonCard, KpiCard, PerformanceChart } from "../components/PromotionPerformanceWidgets";
import { promotionTypeLabels } from "../constants/promotionPerformance";
import { usePromotionResults } from "../hooks/usePromotionResults";
import { toKoreaDateInputValue } from "../../utils/koreaTime";

export default function PromotionResultsPage() {
  const { errorMessage, insight, isLoading, performance, promotionId, promotions, selectedPromotion, setPromotionId } = usePromotionResults();
  const promotionOptions = promotions.map((promotion) => ({ label: `${promotion.title} · ${promotionTypeLabels[promotion.type] ?? promotion.type}`, value: promotion.id }));
  const conversionRate = performance?.promotionPeriod.viewCount ? (performance.promotionPeriod.orderCount / performance.promotionPeriod.viewCount) * 100 : 0;
  const previousConversionRate = performance?.comparedPeriod.viewCount ? (performance.comparedPeriod.orderCount / performance.comparedPeriod.viewCount) * 100 : 0;

  return <SiteLayout><section className="promotion-results-page" aria-labelledby="promotion-results-title">
    <header className="promotion-results-header"><div><p>프로모션 &gt; 결과 분석</p><div className="promotion-results-title-row"><h1 id="promotion-results-title">프로모션 결과 분석</h1><img src={analysisCat} alt="" aria-hidden="true" /></div><span>프로모션의 성과를 한눈에 분석해 보세요.</span></div></header>
    <div className="promotion-results-picker"><label><span>프로모션</span><CommerceSelect ariaLabel="프로모션 선택" options={promotionOptions} value={promotionId} onChange={setPromotionId} /></label><span className="promotion-results-period"><b>기간</b><em>{selectedPromotion ? formatDateRange(selectedPromotion.startAt, selectedPromotion.endAt) : "-"}</em></span></div>
    {isLoading ? <p className="promotion-results-state">성과 데이터를 불러오는 중입니다.</p> : null}
    {errorMessage ? <p className="promotion-results-state" role="alert">{errorMessage}</p> : null}
    {!isLoading && !errorMessage && performance ? <><section className="promotion-results-section"><h2>핵심 성과 요약</h2><p className="promotion-results-state">{performance.itemName} · {performance.itemType} · {performance.itemId}</p><div className="promotion-results-kpis"><KpiCard label="조회수" value={performance.promotionPeriod.viewCount.toLocaleString("ko-KR")} rate={performance.comparedPeriod.increasedViewRate} /><KpiCard label="주문 수" value={performance.promotionPeriod.orderCount.toLocaleString("ko-KR")} rate={performance.comparedPeriod.increasedOrderRate} /><KpiCard label="주문 증가" value={signedNumber(performance.comparedPeriod.increasedOrderCount)} rate={performance.comparedPeriod.increasedOrderRate} /><KpiCard label="전환율" value={`${conversionRate.toFixed(2)}%`} rate={(conversionRate - previousConversionRate).toFixed(2)} suffix="%p" /></div></section>
      <section className="promotion-results-panel promotion-results-trend"><div className="promotion-results-panel-title"><h2>조회수 추이</h2><div><span className="is-current" />이번 프로모션 <span className="is-previous" />이전 비교 기간</div></div><PerformanceChart performance={performance} /></section>
      <div className="promotion-results-comparison-grid"><ComparisonCard title="조회수 비교" current={performance.promotionPeriod.viewCount} previous={performance.comparedPeriod.viewCount} /><ComparisonCard title="주문 수 비교" current={performance.promotionPeriod.orderCount} previous={performance.comparedPeriod.orderCount} /></div>
      <section className="promotion-results-panel promotion-results-daily-report"><div className="promotion-results-panel-title"><h2>일일 성과 보고서</h2><span>총 {performance.dailyPerformances.length}일</span></div><div className="promotion-results-table-wrap"><table><thead><tr><th>날짜</th><th>조회수</th><th>주문 수</th><th>전환율</th></tr></thead><tbody>{performance.dailyPerformances.map((daily) => <tr key={daily.date}><td>{daily.date}</td><td>{daily.viewCount.toLocaleString("ko-KR")}</td><td>{daily.orderCount.toLocaleString("ko-KR")}</td><td>{daily.viewCount ? `${((daily.orderCount / daily.viewCount) * 100).toFixed(2)}%` : "0.00%"}</td></tr>)}</tbody></table></div></section>
      <section className="promotion-results-insight"><span aria-hidden="true">!</span><div><strong>인사이트</strong><p>{insight}</p></div><img src={analysisCat} alt="" aria-hidden="true" /></section></> : null}
  </section></SiteLayout>;
}

function signedNumber(value: number): string { return `${value >= 0 ? "+" : ""}${value.toLocaleString("ko-KR")}`; }
function formatDateRange(startAt: string, endAt: string): string { return `${toKoreaDateInputValue(startAt)} ~ ${toKoreaDateInputValue(endAt)}`; }
