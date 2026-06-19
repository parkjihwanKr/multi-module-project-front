import { useMemo, useState } from "react";
import analysisCat from "../../../asset/logo/shopping-cat.png";
import CommerceSelect from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";

type MemeEmojiAnalytics = {
  id: string;
  title: string;
  type: "emoji" | "mememoji";
  startAt: string;
  endAt: string;
  current: {
    viewCount: number;
    reactionCount: number;
    useCount: number;
    downloadCount: number;
  };
  previous: {
    viewCount: number;
    reactionCount: number;
    useCount: number;
    downloadCount: number;
  };
  daily: Array<{
    date: string;
    viewCount: number;
    reactionCount: number;
    useCount: number;
  }>;
};

const analyticsItems: MemeEmojiAnalytics[] = [
  {
    id: "my-mememoji-cat",
    title: "월요일 버티는 고양이",
    type: "mememoji",
    startAt: "2026-06-01",
    endAt: "2026-06-10",
    current: { viewCount: 2840, reactionCount: 438, useCount: 312, downloadCount: 91 },
    previous: { viewCount: 2210, reactionCount: 301, useCount: 218, downloadCount: 74 },
    daily: [
      { date: "2026-06-01", viewCount: 218, reactionCount: 32, useCount: 21 },
      { date: "2026-06-02", viewCount: 244, reactionCount: 36, useCount: 28 },
      { date: "2026-06-03", viewCount: 261, reactionCount: 41, useCount: 30 },
      { date: "2026-06-04", viewCount: 293, reactionCount: 43, useCount: 32 },
      { date: "2026-06-05", viewCount: 308, reactionCount: 49, useCount: 35 },
      { date: "2026-06-06", viewCount: 322, reactionCount: 51, useCount: 37 },
      { date: "2026-06-07", viewCount: 301, reactionCount: 45, useCount: 34 },
      { date: "2026-06-08", viewCount: 337, reactionCount: 54, useCount: 39 },
      { date: "2026-06-09", viewCount: 277, reactionCount: 42, useCount: 27 },
      { date: "2026-06-10", viewCount: 279, reactionCount: 45, useCount: 29 },
    ],
  },
  {
    id: "my-emoji-party",
    title: "파티타임 이모지",
    type: "emoji",
    startAt: "2026-06-01",
    endAt: "2026-06-10",
    current: { viewCount: 1930, reactionCount: 286, useCount: 184, downloadCount: 57 },
    previous: { viewCount: 2060, reactionCount: 241, useCount: 162, downloadCount: 49 },
    daily: [
      { date: "2026-06-01", viewCount: 182, reactionCount: 24, useCount: 14 },
      { date: "2026-06-02", viewCount: 176, reactionCount: 27, useCount: 16 },
      { date: "2026-06-03", viewCount: 191, reactionCount: 28, useCount: 18 },
      { date: "2026-06-04", viewCount: 205, reactionCount: 31, useCount: 20 },
      { date: "2026-06-05", viewCount: 210, reactionCount: 34, useCount: 23 },
      { date: "2026-06-06", viewCount: 198, reactionCount: 30, useCount: 17 },
      { date: "2026-06-07", viewCount: 188, reactionCount: 27, useCount: 18 },
      { date: "2026-06-08", viewCount: 199, reactionCount: 32, useCount: 19 },
      { date: "2026-06-09", viewCount: 186, reactionCount: 26, useCount: 18 },
      { date: "2026-06-10", viewCount: 195, reactionCount: 27, useCount: 21 },
    ],
  },
];

export default function MemeEmojiAnalyticsPage() {
  const [resourceId, setResourceId] = useState(analyticsItems[0]?.id ?? "");
  const selectedResource = analyticsItems.find((item) => item.id === resourceId) ?? analyticsItems[0];
  const resourceOptions = analyticsItems.map((item) => ({ label: item.title, value: item.id }));
  const usageRate = selectedResource.current.viewCount ? (selectedResource.current.useCount / selectedResource.current.viewCount) * 100 : 0;
  const previousUsageRate = selectedResource.previous.viewCount ? (selectedResource.previous.useCount / selectedResource.previous.viewCount) * 100 : 0;
  const viewRate = changeRate(selectedResource.current.viewCount, selectedResource.previous.viewCount);
  const reactionRate = changeRate(selectedResource.current.reactionCount, selectedResource.previous.reactionCount);
  const useRate = changeRate(selectedResource.current.useCount, selectedResource.previous.useCount);

  const insight = useMemo(() => {
    return useRate >= 0
      ? `선택한 리소스의 사용 수가 이전 비교 기간보다 ${useRate.toFixed(1)}% 증가했습니다. 반응이 좋은 게시글과 상품 상세 영역에 더 노출해 보세요.`
      : `선택한 리소스의 사용 수가 이전 비교 기간보다 ${Math.abs(useRate).toFixed(1)}% 감소했습니다. 썸네일과 문구의 첫인상을 점검해 보세요.`;
  }, [useRate]);

  return (
    <SiteLayout>
      <section className="promotion-results-page" aria-labelledby="meme-analytics-title">
        <header className="promotion-results-hero">
          <img src={analysisCat} alt="" aria-hidden="true" />
          <div>
            <h1 id="meme-analytics-title">내가 등록한 이모지/밈모지 분석</h1>
            <p>내 커스텀 리소스의 조회, 반응, 사용 흐름을 한눈에 확인하세요.</p>
          </div>
        </header>

        <div className="promotion-results-picker">
          <label>
            <span>리소스</span>
            <CommerceSelect ariaLabel="이모지/밈모지 선택" options={resourceOptions} value={resourceId} onChange={setResourceId} />
          </label>
          <span className="promotion-results-period"><b>기간</b><em>{selectedResource.startAt} ~ {selectedResource.endAt}</em></span>
        </div>

        <section className="promotion-results-section">
          <h2>핵심 성과 요약</h2>
          <div className="promotion-results-kpis">
            <KpiCard label="조회수" value={selectedResource.current.viewCount.toLocaleString("ko-KR")} rate={viewRate} />
            <KpiCard label="리액션" value={selectedResource.current.reactionCount.toLocaleString("ko-KR")} rate={reactionRate} />
            <KpiCard label="사용 수" value={selectedResource.current.useCount.toLocaleString("ko-KR")} rate={useRate} />
            <KpiCard label="사용 전환율" value={`${usageRate.toFixed(2)}%`} rate={usageRate - previousUsageRate} suffix="%p" />
          </div>
        </section>

        <section className="promotion-results-panel promotion-results-trend">
          <div className="promotion-results-panel-title">
            <h2>조회수 추이</h2>
            <div><span className="is-current" />현재 기간 <span className="is-previous" />이전 비교 기간</div>
          </div>
          <AnalyticsChart item={selectedResource} />
        </section>

        <div className="promotion-results-comparison-grid">
          <ComparisonCard title="조회수 비교" current={selectedResource.current.viewCount} previous={selectedResource.previous.viewCount} />
          <ComparisonCard title="사용 수 비교" current={selectedResource.current.useCount} previous={selectedResource.previous.useCount} />
        </div>

        <section className="promotion-results-panel promotion-results-daily-report">
          <div className="promotion-results-panel-title">
            <h2>일일 성과 보고서</h2>
            <span>총 {selectedResource.daily.length}일</span>
          </div>
          <div className="promotion-results-table-wrap">
            <table>
              <thead><tr><th>날짜</th><th>조회수</th><th>리액션</th><th>사용 수</th></tr></thead>
              <tbody>
                {selectedResource.daily.map((daily) => (
                  <tr key={daily.date}>
                    <td>{daily.date}</td>
                    <td>{daily.viewCount.toLocaleString("ko-KR")}</td>
                    <td>{daily.reactionCount.toLocaleString("ko-KR")}</td>
                    <td>{daily.useCount.toLocaleString("ko-KR")}</td>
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
      </section>
    </SiteLayout>
  );
}

function KpiCard({ label, value, rate, suffix = "%" }: { label: string; value: string; rate: number; suffix?: string }) {
  return (
    <article>
      <span className="promotion-results-kpi-icon" aria-hidden="true">↗</span>
      <strong>{label}</strong>
      <b>{value}</b>
      <small className={rate >= 0 ? "is-positive" : "is-negative"}>
        {rate >= 0 ? "▲" : "▼"} {Math.abs(rate).toFixed(2)}{suffix}
      </small>
    </article>
  );
}

function AnalyticsChart({ item }: { item: MemeEmojiAnalytics }) {
  const current = item.daily;
  const maxValue = Math.max(...current.map((daily) => daily.viewCount), item.previous.viewCount / Math.max(current.length, 1), 1);
  const currentPoints = toPoints(current.map((daily) => daily.viewCount), maxValue);
  const previousAverage = item.previous.viewCount / Math.max(current.length, 1);
  const previousPoints = toPoints(current.map((_, index) => previousAverage * (0.76 + index * 0.035)), maxValue);

  return (
    <div className="promotion-results-chart">
      <svg viewBox="0 0 720 240" role="img" aria-label="일별 이모지/밈모지 조회수 추이">
        {[40, 90, 140, 190].map((y) => <line key={y} x1="28" x2="700" y1={y} y2={y} className="chart-grid-line" />)}
        <polyline points={previousPoints} className="chart-line previous" />
        <polyline points={currentPoints} className="chart-line current" />
        {currentPoints.split(" ").map((point) => {
          const [cx, cy] = point.split(",");
          return <circle key={point} cx={cx} cy={cy} r="4" className="chart-point" />;
        })}
      </svg>
      <div className="promotion-results-chart-labels">
        {current.map((daily) => <span key={daily.date}>{daily.date.slice(5).replace("-", ".")}</span>)}
      </div>
    </div>
  );
}

function ComparisonCard({ title, current, previous }: { title: string; current: number; previous: number }) {
  const max = Math.max(current, previous, 1);
  return (
    <section className="promotion-results-panel promotion-results-bars">
      <h2>{title}</h2>
      <div><span>현재 기간</span><i><b style={{ width: `${(current / max) * 100}%` }} /></i><strong>{current.toLocaleString("ko-KR")}</strong></div>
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

function changeRate(current: number, previous: number): number {
  if (!previous) return current ? 100 : 0;
  return ((current - previous) / previous) * 100;
}
