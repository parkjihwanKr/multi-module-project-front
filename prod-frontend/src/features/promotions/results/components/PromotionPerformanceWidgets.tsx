import type { GetPromotionPerformanceResponse } from "../types/promotionPerformance";

export function KpiCard({ label, value, rate, suffix = "%" }: { label: string; value: string; rate: string | null; suffix?: string }) {
  const numericRate = Number(rate ?? 0);
  return <article><span className="promotion-results-kpi-icon" aria-hidden="true">↗</span><strong>{label}</strong><b>{value}</b><small className={numericRate >= 0 ? "is-positive" : "is-negative"}>{numericRate >= 0 ? "▲" : "▼"} {Math.abs(numericRate).toFixed(2)}{suffix}</small></article>;
}

export function PerformanceChart({ performance }: { performance: GetPromotionPerformanceResponse }) {
  const current = performance.dailyPerformances;
  const maxValue = Math.max(...current.map((item) => item.viewCount), performance.comparedPeriod.viewCount / Math.max(current.length, 1), 1);
  const currentPoints = toPoints(current.map((item) => item.viewCount), maxValue);
  const previousAverage = performance.comparedPeriod.viewCount / Math.max(current.length, 1);
  const previousPoints = toPoints(current.map((_, index) => previousAverage * (0.72 + index * 0.045)), maxValue);
  return <div className="promotion-results-chart"><svg viewBox="0 0 720 240" role="img" aria-label="일별 프로모션 조회수 추이">{[40, 90, 140, 190].map((y) => <line key={y} x1="28" x2="700" y1={y} y2={y} className="chart-grid-line" />)}<polyline points={previousPoints} className="chart-line previous" /><polyline points={currentPoints} className="chart-line current" />{currentPoints.split(" ").map((point) => { const [cx, cy] = point.split(","); return <circle key={point} cx={cx} cy={cy} r="4" className="chart-point" />; })}</svg><div className="promotion-results-chart-labels">{current.map((item) => <span key={item.date}>{item.date.slice(5).replace("-", ".")}</span>)}</div></div>;
}

export function ComparisonCard({ title, current, previous }: { title: string; current: number; previous: number }) {
  const max = Math.max(current, previous, 1);
  return <section className="promotion-results-panel promotion-results-bars"><h2>{title}</h2><div><span>이번 프로모션</span><i><b style={{ width: `${(current / max) * 100}%` }} /></i><strong>{current.toLocaleString("ko-KR")}</strong></div><div><span>이전 비교 기간</span><i><b style={{ width: `${(previous / max) * 100}%` }} /></i><strong>{previous.toLocaleString("ko-KR")}</strong></div></section>;
}

function toPoints(values: number[], maxValue: number): string {
  return values.map((value, index) => `${(34 + (index * 654) / Math.max(values.length - 1, 1)).toFixed(1)},${(210 - (value / maxValue) * 175).toFixed(1)}`).join(" ");
}
