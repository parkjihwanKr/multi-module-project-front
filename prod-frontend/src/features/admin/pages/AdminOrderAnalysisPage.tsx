import type { ReactNode } from "react";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";

const categoryOptions: CommerceSelectOption[] = [{ label: "전체 카테고리", value: "all" }];
const channelOptions: CommerceSelectOption[] = [{ label: "전체 채널", value: "all" }];
const compareOptions: CommerceSelectOption[] = [{ label: "이전 7일 (2026.05.20 ~ 2026.05.26)", value: "prev7" }];
const metrics = [
  { icon: "WON", label: "총 매출액", value: "5,680,000원", change: "18.7%", note: "이전 7일 대비" },
  { icon: "CART", label: "총 주문 수", value: "238건", change: "12.3%", note: "이전 7일 대비" },
  { icon: "%", label: "전환율", value: "3.42%", change: "0.68%p", note: "이전 7일 대비" },
  { icon: "CARD", label: "평균 주문 금액", value: "23,866원", change: "5.6%", note: "이전 7일 대비" },
  { icon: "REF", label: "환불 건수", value: "6건", change: "14.3%", note: "이전 7일 대비", down: true },
];
const topProducts = [
  ["행복한 밈냥이 이모지 팩", "문구/굿즈", "1,250,000원"],
  ["우주 탐험 밈냥 스티커", "문구/굿즈", "870,000원"],
  ["시바 밈 키링", "액세서리", "650,000원"],
  ["밈냥이 후드티", "패션/의류", "480,000원"],
  ["댕댕이 에코백", "패션/잡화", "430,000원"],
];
const recentOrders = [
  ["20260602-0001234", "2026.06.02 14:35:22", "김밈이", "행복한 밈냥이 이모지 팩", "1", "5,900원", "배송 완료", "웹사이트"],
  ["20260602-0001233", "2026.06.02 14:12:09", "이댕댕", "우주 탐험 밈냥 스티커", "2", "8,500원", "배송 중", "모바일"],
  ["20260602-0001232", "2026.06.02 13:48:51", "박시바", "시바 밈 키링", "1", "6,900원", "배송 중", "웹사이트"],
  ["20260602-0001231", "2026.06.02 13:21:33", "최밈멍", "밈냥이 후드티", "1", "29,000원", "배송 완료", "웹사이트"],
  ["20260602-0001230", "2026.06.02 12:58:07", "정콩이", "댕댕이 에코백", "1", "14,000원", "배송 완료", "모바일"],
];

export default function AdminOrderAnalysisPage() {
  return (
    <SiteLayout>
      <section className="admin-dashboard" aria-labelledby="admin-order-title">
        <AdminTitle icon="BAR" title="상품 · 주문 분석" description="상품과 주문 데이터를 분석하여 판매 성과와 고객 구매 패턴을 확인해보세요." />
        <div className="admin-toolbar">
          <div className="admin-field is-wide">
            <span>기간 설정</span>
            <strong>2026.05.27 ~ 2026.06.02</strong>
          </div>
          <button>오늘</button>
          <button className="is-active">7일</button>
          <button>30일</button>
          <button>90일</button>
          <CommerceSelect ariaLabel="카테고리" options={categoryOptions} value="all" onChange={() => undefined} />
          <CommerceSelect ariaLabel="채널" options={channelOptions} value="all" onChange={() => undefined} />
          <CommerceSelect ariaLabel="비교 기간" options={compareOptions} value="prev7" onChange={() => undefined} />
        </div>
        <div className="admin-metric-grid">{metrics.map((item) => <MetricCard key={item.label} {...item} />)}</div>
        <div className="admin-grid admin-grid-4">
          <Panel title="매출 추이" className="is-large"><LineChart /></Panel>
          <Panel title="카테고리별 매출 비중"><DonutLegend /></Panel>
          <Panel title="인기 상품 TOP 5"><RankingList items={topProducts} /></Panel>
          <Panel title="주문 상태 퍼널"><Funnel /></Panel>
        </div>
        <div className="admin-grid admin-grid-bottom">
          <Panel title="시간대별 주문 분포"><Heatmap /></Panel>
          <Panel title="최근 주문 내역" className="is-table"><DataTable rows={recentOrders} /></Panel>
        </div>
      </section>
    </SiteLayout>
  );
}

function AdminTitle({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <header className="admin-title">
      <span>{icon}</span>
      <h1 id="admin-order-title">{title}</h1>
      <p>{description}</p>
      <div>
        <button>새로고침</button>
        <button className="is-primary">분석 리포트 다운로드</button>
      </div>
    </header>
  );
}

function MetricCard({ icon, label, value, change, note, down }: { icon: string; label: string; value: string; change: string; note: string; down?: boolean }) {
  return (
    <article className="admin-metric">
      <span>{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <p className={down ? "is-down" : ""}>
          {change}<em>{note}</em>
        </p>
      </div>
    </article>
  );
}

function Panel({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`admin-panel ${className}`}>
      <header>
        <h2>{title}</h2>
        <button>매출액</button>
      </header>
      {children}
    </section>
  );
}

function LineChart() {
  return <svg className="admin-line-chart" viewBox="0 0 520 180" role="img" aria-label="매출 추이"><path d="M20 125 C70 120 85 145 120 142 S165 80 205 85 S260 135 300 80 S350 70 385 112 S455 124 500 82" /><path className="is-dashed" d="M20 150 C80 130 130 135 180 140 S260 115 310 125 S410 120 500 105" /><g>{[20, 100, 180, 260, 340, 420, 500].map((x) => <circle key={x} cx={x} cy={x === 260 ? 80 : 120} r="3" />)}</g></svg>;
}

function DonutLegend() {
  const items = [["패션/의류", "38.6%"], ["액세서리", "24.3%"], ["홈/리빙", "16.7%"], ["문구/굿즈", "12.1%"], ["기타", "8.3%"]];
  return <div className="admin-donut-wrap"><div className="admin-donut" /><ul>{items.map(([label, value]) => <li key={label}><span />{label}<strong>{value}</strong></li>)}</ul></div>;
}

function RankingList({ items }: { items: string[][] }) {
  return <ol className="admin-ranking">{items.map((item, index) => <li key={item[0]}><span>{index + 1}</span><div><strong>{item[0]}</strong><small>{item[1]}</small></div><b>{item[2]}</b></li>)}</ol>;
}

function Funnel() {
  return <div className="admin-funnel">{["주문 접수 238건", "결제 완료 228건", "배송 준비 152건", "배송 중 108건", "배송 완료 96건"].map((label, index) => <div key={label} style={{ width: `${92 - index * 13}%` }}>{label}</div>)}</div>;
}

function Heatmap() {
  return <div className="admin-heatmap">{Array.from({ length: 84 }, (_, index) => <span key={index} className={`l${index % 5}`} />)}</div>;
}

function DataTable({ rows }: { rows: string[][] }) {
  return <table className="admin-table"><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>)}</tbody></table>;
}
