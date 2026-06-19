import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";

const filterOptions: Record<string, CommerceSelectOption[]> = {
  project: [{ label: "전체 프로젝트", value: "all" }],
  severity: [{ label: "전체 심각도", value: "all" }],
  status: [{ label: "전체 상태", value: "all" }],
  assignee: [{ label: "전체 담당자", value: "all" }],
};
const lanes = [
  ["신규", "36", ["결제 승인 후 주문 상태가 변경되지 않음", "장바구니 수량 변경 시 총 금액 불일치", "상품 이미지 썸네일 깨짐 현상"]],
  ["확인 중", "28", ["쿠폰 적용 시 할인 금액 오류", "마이페이지 주소 수정 불가"]],
  ["진행 중", "52", ["로그인 유지 시간이 짧게 설정됨", "모바일에서 필터 적용 시 화면 깨짐"]],
  ["해결 완료", "120", ["푸시 알림 중복 수신", "상품 상세 페이지 로딩 지연"]],
];
const issueRows = [
  ["BUG-2026-0241", "결제 승인 후 주문 상태가 변경되지 않음", "주문/결제", "긴급", "김테스터", "김개발", "2026.06.02 14:32", "신규"],
  ["BUG-2026-0240", "비회원 주문 내역 조회 실패", "주문/결제", "높음", "이지현", "-", "2026.06.02 13:45", "신규"],
  ["BUG-2026-0239", "장바구니 수량 변경 시 총 금액 불일치", "장바구니", "높음", "박지훈", "이도현", "2026.06.02 12:21", "확인 중"],
  ["BUG-2026-0238", "쿠폰 적용 시 할인 금액 오류", "프로모션", "높음", "이서연", "최민수", "2026.06.02 11:03", "확인 중"],
  ["BUG-2026-0237", "상품 이미지 썸네일 깨짐 현상", "상품", "보통", "박지훈", "-", "2026.06.02 10:23", "진행 중"],
];

export default function AdminBugReportPage() {
  return (
    <SiteLayout>
      <section className="admin-dashboard" aria-labelledby="admin-bug-title">
        <header className="admin-title">
          <span>BUG</span>
          <h1 id="admin-bug-title">버그 리포트</h1>
          <p>서비스의 이슈를 모니터링하고 빠르게 해결해 보세요.</p>
          <div>
            <button className="is-primary">버그 리포트 작성</button>
            <button>내 리포트</button>
          </div>
        </header>
        <div className="admin-toolbar">
          <CommerceSelect ariaLabel="프로젝트" options={filterOptions.project} value="all" onChange={() => undefined} />
          <CommerceSelect ariaLabel="심각도" options={filterOptions.severity} value="all" onChange={() => undefined} />
          <CommerceSelect ariaLabel="상태" options={filterOptions.status} value="all" onChange={() => undefined} />
          <CommerceSelect ariaLabel="담당자" options={filterOptions.assignee} value="all" onChange={() => undefined} />
          <div className="admin-field is-wide"><span>기간</span><strong>2026.05.27 ~ 2026.06.02</strong></div>
          <button>오늘</button><button className="is-active">7일</button><button>30일</button><button>90일</button>
        </div>
        <div className="admin-metric-grid">
          {[
            ["ALL", "전체 이슈", "236건", "12.5%"],
            ["!", "긴급 이슈", "18건", "5.6%"],
            ["RUN", "진행 중", "52건", "8.2%"],
            ["OK", "해결 완료", "164건", "14.3%"],
            ["TIME", "평균 해결 시간", "1.8일", "0.3일"],
          ].map(([icon, label, value, change]) => (
            <article className="admin-metric" key={label}>
              <span>{icon}</span>
              <div><small>{label}</small><strong>{value}</strong><p>{change}<em>이전 7일 대비</em></p></div>
            </article>
          ))}
        </div>
        <div className="admin-grid admin-bug-layout">
          <section className="admin-panel is-large">
            <header><h2>이슈 현황</h2></header>
            <div className="admin-kanban">
              {lanes.map(([title, count, items]) => (
                <div key={title as string}>
                  <h3>{title} <span>{count}</span></h3>
                  {(items as string[]).map((item) => <article key={item}><strong>{item}</strong><small>김테스터 · 1시간 전</small></article>)}
                  <button>+ 더보기</button>
                </div>
              ))}
            </div>
          </section>
          <section className="admin-panel">
            <header><h2>최근 업데이트</h2><button>전체 보기 &gt;</button></header>
            <ul className="admin-updates">
              {issueRows.map((row, index) => <li key={row[0]}><span className={`s${index}`}>{row[7]}</span><strong>{row[0]}</strong><p>{row[1]}</p><small>{index + 1}시간 전</small></li>)}
            </ul>
          </section>
        </div>
        <section className="admin-panel is-table">
          <header><h2>이슈 목록 <span>총 236건</span></h2><div><button>정렬: 최신순</button><button>20개씩 보기</button><button>엑셀 다운로드</button></div></header>
          <table className="admin-table"><tbody>{issueRows.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={`${row[0]}-${cell}`}>{cell}</td>)}<td>더보기</td></tr>)}</tbody></table>
        </section>
      </section>
    </SiteLayout>
  );
}
