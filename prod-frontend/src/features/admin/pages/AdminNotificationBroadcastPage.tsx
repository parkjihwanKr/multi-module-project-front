import { useState } from "react";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import SiteLayout from "../../../components/SiteLayout";

const filterOptions: CommerceSelectOption[] = [{ label: "전체", value: "all" }];
const initialMessage = `안녕하세요, 밈커머스입니다.
이번 주말 특별 혜택을 준비했어요.

최대 30% 할인 쿠폰을 지금 바로 받아가세요.
인기 상품도 추가 할인 중입니다.
기간: 6/6(금) ~ 6/8(일) 23:59까지

지금 바로 확인하고 즐거운 쇼핑을 시작해보세요.`;

export default function AdminNotificationBroadcastPage() {
  const [message, setMessage] = useState(initialMessage);
  const [title, setTitle] = useState("주말 한정 스페셜 혜택! 최대 30% 할인 쿠폰 증정");
  const [sent, setSent] = useState(false);
  const [filters, setFilters] = useState({ period: "all", gender: "all", age: "all", purchase: "all", grade: "all" });

  return (
    <SiteLayout>
      <section className="admin-dashboard" aria-labelledby="admin-notification-title">
        <header className="admin-title">
          <span>ALRT</span>
          <h1 id="admin-notification-title">전체 알림 발송</h1>
          <p>모든 회원에게 알림을 발송하여 서비스 소식을 효과적으로 전달하세요.</p>
          <div><button>알림 관리 가이드</button></div>
        </header>
        <div className="admin-notification-layout">
          <section className="admin-panel">
            <h2>01 메시지 작성</h2>
            <label className="admin-compose-field"><span>제목 <em>{title.length}/100</em></span><input value={title} maxLength={100} onChange={(event) => setTitle(event.target.value)} /></label>
            <label className="admin-compose-field"><span>메시지 내용</span><textarea value={message} maxLength={2000} rows={12} onChange={(event) => setMessage(event.target.value)} /></label>
            <div className="admin-compose-actions"><button>이미지</button><button>쿠폰 삽입</button><button>링크 삽입</button><button>변수 삽입</button></div>
          </section>
          <section className="admin-panel">
            <h2>02 대상 설정</h2>
            <div className="admin-target-card"><strong>전체 회원</strong><b>56,782명</b><p>전체 가입 회원에게 발송됩니다.</p></div>
            <div className="admin-filter-grid">
              <CommerceSelect ariaLabel="가입 기간" options={filterOptions} value={filters.period} onChange={(period) => setFilters((current) => ({ ...current, period }))} />
              <CommerceSelect ariaLabel="성별" options={filterOptions} value={filters.gender} onChange={(gender) => setFilters((current) => ({ ...current, gender }))} />
              <CommerceSelect ariaLabel="연령대" options={filterOptions} value={filters.age} onChange={(age) => setFilters((current) => ({ ...current, age }))} />
              <CommerceSelect ariaLabel="최근 구매 이력" options={filterOptions} value={filters.purchase} onChange={(purchase) => setFilters((current) => ({ ...current, purchase }))} />
              <CommerceSelect ariaLabel="회원 등급" options={filterOptions} value={filters.grade} onChange={(grade) => setFilters((current) => ({ ...current, grade }))} />
            </div>
            <button>+ 필터 추가</button>
          </section>
          <section className="admin-panel"><h2>03 알림 유형</h2><div className="admin-channel-grid"><article className="is-selected">PUSH<strong>푸시 알림</strong><small>예상 도달률 92%</small></article><article>MAIL<strong>이메일</strong><small>예상 도달률 68%</small></article><article>SMS<strong>SMS / LMS</strong><small>예상 도달률 45%</small></article></div></section>
          <section className="admin-panel"><h2>미리보기</h2><div className="admin-phone-preview"><div><button>푸시</button><button>이메일</button><button>SMS</button></div><article><strong>밈커머스</strong><small>지금</small><p>{title}</p><span>GIFT</span></article></div><p className="admin-muted">미리보기는 실제 발송 내용과 차이가 있을 수 있습니다.</p></section>
          <section className="admin-panel"><h2>04 발송 설정</h2><label><input type="radio" defaultChecked /> 즉시 발송</label><label><input type="radio" /> 예약 발송 <input type="date" defaultValue="2026-06-04" /> <input type="time" defaultValue="10:00" /></label></section>
        </div>
        <section className="admin-panel admin-send-strip">
          <div className="admin-metric-grid is-four">
            {[["예상 도달 수", "52,180명"], ["예상 알림 수", "36,526명"], ["예상 클릭 수", "7,826명"], ["예상 전환 수", "1,564건"]].map(([label, value]) => <article className="admin-metric" key={label}><span>MET</span><div><small>{label}</small><strong>{value}</strong><p>전체 회원의 91.9%</p></div></article>)}
          </div>
          <div className="admin-warning"><strong>발송 주의 사항</strong><p>광고성 메시지는 관련 법규를 준수하여 발송합니다.</p><p>수신 거부 회원은 발송 대상에서 제외됩니다.</p></div>
          <button className="is-primary" onClick={() => setSent(true)}>알림 발송하기</button><button>임시 저장</button>{sent ? <p role="status">전체 알림 발송 요청이 생성되었습니다.</p> : null}
        </section>
        <section className="admin-panel is-table"><header><h2>최근 발송 내역</h2><button>전체 발송 내역 보기 &gt;</button></header><table className="admin-table"><tbody>{[1, 2, 3].map((row) => <tr key={row}><td>{row}</td><td>{row === 1 ? title : "신규 브랜드 입점 기념 10% 쿠폰 증정"}</td><td>푸시 이메일 SMS</td><td>전체 회원</td><td>56,782명</td><td>69.8%</td><td>21.3%</td><td>2026.06.02 10:00</td><td>발송 완료</td></tr>)}</tbody></table></section>
      </section>
    </SiteLayout>
  );
}
