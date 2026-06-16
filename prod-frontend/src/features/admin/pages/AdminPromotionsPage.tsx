import SiteLayout from "../../../components/SiteLayout";

const promotionRows = [
  ["멤버십 데이 특별 할인", "2026.06.01 ~ 2026.06.07", "3개", "5,000,000원", "3,420,000원", "12,560,000원", "684건", "3.67", "진행 중"],
  ["썸머 바캉스 기획전", "2026.06.01 ~ 2026.06.30", "4개", "8,000,000원", "5,260,000원", "18,890,000원", "1,128건", "3.59", "진행 중"],
  ["리뷰 작성 이벤트", "2026.05.20 ~ 2026.06.19", "2개", "1,500,000원", "980,000원", "2,340,000원", "276건", "2.39", "진행 중"],
  ["카카오 특가 위크", "2026.06.10 ~ 2026.06.16", "1개", "2,000,000원", "1,420,000원", "3,920,000원", "512건", "2.76", "예정"],
  ["신규 회원 웰컴 쿠폰", "2026.05.01 ~ 2026.06.30", "2개", "3,000,000원", "2,380,000원", "6,120,000원", "328건", "2.57", "진행 중"],
];

export default function AdminPromotionsPage() {
  return (
    <SiteLayout>
      <section className="admin-dashboard" aria-labelledby="admin-promotion-title">
        <header className="admin-title"><span>▶</span><h1 id="admin-promotion-title">프로모션 현황</h1><p>진행 중인 프로모션의 성과와 채널별 효율을 한눈에 확인하세요.</p><div><button>이번 달 (2026.06.01 - 2026.06.30)</button><button className="is-primary">분석 리포트 다운로드</button></div></header>
        <div className="admin-metric-grid is-six">
          {[
            ["📣", "진행 중인 프로모션", "6개", "전체 보기"],
            ["₩", "총 예산", "28,500,000원", "이번 달"],
            ["◎", "총 집행액", "17,860,000원", "집행률 62.6%"],
            ["⌁", "총 매출 기여액", "54,320,000원", "▲ 18.7%"],
            ["%", "ROAS", "3.04", "▲ 15.2%"],
            ["🛒", "주문 기여 수", "3,256건", "▲ 12.8%"],
          ].map(([icon, label, value, note]) => <MetricCard key={label} icon={icon} label={label} value={value} change={note} note="" />)}
        </div>
        <div className="admin-grid admin-promotion-layout">
          <Panel title="채널별 성과" className="is-large"><BarLineChart /></Panel>
          <Panel title="진행 중인 프로모션"><PromotionCards /></Panel>
          <Panel title="예산/집행 요약"><DonutLegend /><LineChart /></Panel>
        </div>
        <div className="admin-grid admin-grid-bottom">
          <Panel title="매출 기여 추이"><LineChart /></Panel>
          <Panel title="프로모션 상세 성과" className="is-table"><DataTable rows={promotionRows} /></Panel>
        </div>
      </section>
    </SiteLayout>
  );
}

function MetricCard({ icon, label, value, change, note }: { icon: string; label: string; value: string; change: string; note: string }) {
  return <article className="admin-metric"><span>{icon}</span><div><small>{label}</small><strong>{value}</strong><p>{change}<em>{note}</em></p></div></article>;
}
function Panel({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) { return <section className={`admin-panel ${className}`}><header><h2>{title}</h2><button>매출 기여액⌄</button></header>{children}</section>; }
function LineChart() { return <svg className="admin-line-chart" viewBox="0 0 520 160"><path d="M20 130 C80 118 95 80 140 92 S230 116 275 84 S360 95 410 52 S470 90 500 72" /><path className="is-light" d="M20 140 C90 120 120 105 180 116 S260 104 310 94 S420 82 500 90" /></svg>; }
function BarLineChart() { return <div className="admin-bar-line">{["네이버", "카카오", "인스타그램", "유튜브", "메타 광고", "이메일", "기타"].map((label, index) => <div key={label}><span style={{ height: `${110 - index * 12}px` }} /><small>{label}</small></div>)}</div>; }
function DonutLegend() { return <div className="admin-donut-wrap"><div className="admin-donut"><b>62.6%</b></div><ul><li><span />총 예산<strong>28,500,000원</strong></li><li><span />총 집행액<strong>17,860,000원</strong></li><li><span />잔여 예산<strong>10,640,000원</strong></li></ul></div>; }
function PromotionCards() { return <ul className="admin-promo-list">{promotionRows.slice(0, 4).map((row, index) => <li key={row[0]}><div className={`admin-promo-banner b${index}`}>{row[0]}</div><div><strong>{row[0]}</strong><small>{row[1]}</small><span>{row[8]}</span></div></li>)}</ul>; }
function DataTable({ rows }: { rows: string[][] }) { return <table className="admin-table"><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{cell}</td>)}</tr>)}</tbody></table>; }
