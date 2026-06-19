import { useState } from "react";
import { Link } from "react-router-dom";
import summaryExpireIcon from "../../../asset/icon/promotion/summary-expired.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { memeEmojiReviewItems, memeEmojiStatusSteps, type MemeEmojiStatus } from "../data/memeEmojiReviewItems";

const statusSteps = memeEmojiStatusSteps;
const pageSize = 10;
const statusItems: { icon: string; label: string; status: MemeEmojiStatus; value: number }[] = [
  { icon: summaryAllIcon, label: "초안 등록", status: "초안 등록", value: 14 },
  { icon: summaryRequestedIcon, label: "초안 검토", status: "초안 검토", value: 11 },
  { icon: summaryScheduledIcon, label: "초안 승인", status: "초안 승인", value: 8 },
  { icon: summaryExpireIcon, label: "최종안 제출", status: "최종안 제출", value: 7 },
  { icon: summaryEndedIcon, label: "최종안 승인", status: "최종안 승인", value: 6 },
  { icon: summaryPaymentPendingIcon, label: "결제 완료", status: "결제 완료", value: 5 }
];

const statusReviewLinks: Partial<Record<MemeEmojiStatus, { buildPath: (id: string) => string; sampleId: string }>> = {
  "초안 검토": {
    buildPath: (id) => `/custom-emojis/requests/${id}/draft-review`,
    sampleId: "MEME-REQ-202606-002",
  },
  "초안 승인": {
    buildPath: (id) => `/custom-emojis/admin/draft-reviews/${id}`,
    sampleId: "MEME-REQ-202606-003",
  },
  "최종안 제출": {
    buildPath: (id) => `/custom-emojis/final-submissions/${id}`,
    sampleId: "MEME-REQ-202606-005",
  },
  "최종안 승인": {
    buildPath: (id) => `/custom-emojis/final-reviews/${id}`,
    sampleId: "MEME-REG-202606-005",
  },
};

const requestItems = memeEmojiReviewItems;

export default function MemeEmojiRequestStatusPage() {
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("06");
  const [currentPage, setCurrentPage] = useState(1);
  const yearOptions: CommerceSelectOption[] = Array.from(new Set(requestItems.map((item) => item.createdAt.slice(0, 4))))
    .sort((a, b) => Number(b) - Number(a))
    .map((year) => ({ label: `${year}년`, value: year }));
  const monthOptions: CommerceSelectOption[] = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { label: `${Number(month)}월`, value: month };
  });
  const filteredItems = requestItems.filter((item) => {
    const matchesPeriod = item.createdAt.startsWith(`${selectedYear}.${selectedMonth}`);
    const query = submittedKeyword.trim().toLowerCase();
    const matchesKeyword = !query || `${item.title} ${item.requesterName} ${item.requesterPhone} ${item.id}`.toLowerCase().includes(query);

    return matchesPeriod && matchesKeyword;
  });
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSearch = () => {
    setSubmittedKeyword(keyword);
    setCurrentPage(1);
  };

  const handlePeriodChange = (nextYear: string, nextMonth: string) => {
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
    setCurrentPage(1);
  };

  return (
    <SiteLayout>
      <section className="seller-orders-dashboard" aria-labelledby="meme-request-status-title">
        <header>
          <img src={shoppingCat} alt="" aria-hidden="true" />
          <div className="meme-request-status-header">
            <h1 id="meme-request-status-title">커스텀 밈모지 요청 현황</h1>
            <p>배정된 요청의 초안부터 최종안 승인까지 진행 상태를 확인하세요.</p>
          </div>
        </header>
        <section className="seller-orders-status-summary meme-request-status-summary">
          {statusItems.map((item, index) => {
            const summaryPath = getStatusSummaryPath(item.status);

            return (
              <article key={item.label}>
                {summaryPath ? (
                  <Link className="meme-request-status-link" to={summaryPath}>
                    <span className={index === 0 ? "is-active" : undefined}>
                      <img src={item.icon} alt="" />
                    </span>
                    <strong>{item.label}</strong>
                    <b>{item.value}건</b>
                  </Link>
                ) : (
                  <div className="meme-request-status-link">
                  <span className={index === 0 ? "is-active" : undefined}>
                    <img src={item.icon} alt="" />
                  </span>
                  <strong>{item.label}</strong>
                  <b>{item.value}건</b>
                  </div>
                )}
              </article>
            );
          })}
        </section>
        <form
          className="seller-orders-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            handleSearch();
          }}
        >
          <label>
            <span className="sr-only">조회 연도</span>
            <CommerceSelect ariaLabel="조회 연도" options={yearOptions} value={selectedYear} onChange={(value) => handlePeriodChange(value, selectedMonth)} />
          </label>
          <label>
            <span className="sr-only">조회 월</span>
            <CommerceSelect ariaLabel="조회 월" options={monthOptions} value={selectedMonth} onChange={(value) => handlePeriodChange(selectedYear, value)} />
          </label>
          <label>
            <span className="sr-only">밈모지 요청 검색</span>
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="요청자명 또는 요청번호 검색" />
          </label>
          <button className="seller-orders-search-button" type="submit">
            검색
          </button>
        </form>
        <ul className="seller-orders-list">
          {currentItems.map((item, index) => {
            const itemIndex = (currentPage - 1) * pageSize + index;
            const statusIndex = Math.max(0, statusSteps.indexOf(item.status));
            const reviewPath = getStatusReviewPath(item.status, item.id);
            const cardContent = (
              <>
                <div className="seller-order-date">
                  <strong>{item.createdAt}</strong>
                  <span>{itemIndex % 2 ? "10:35" : "16:10"}</span>
                  <small>{item.id}</small>
                </div>
                <div className="seller-order-buyer">
                  <strong>{maskName(item.requesterName)}</strong>
                  <span>{maskPhone(item.requesterPhone)}</span>
                </div>
                <div className="seller-order-product">
                  <span>REQ</span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>기준 이모지: {item.baseEmoji}</small>
                  </div>
                </div>
                <div className="seller-order-price">
                  <strong>{(7200 + itemIndex * 1300).toLocaleString("ko-KR")}원</strong>
                </div>
                <div className={`seller-order-progress meme-registration-progress is-step-${statusIndex}`}>
                  {statusSteps.map((step, stepIndex) => (
                    <span key={step}>
                      <i />
                      {stepIndex === statusIndex ? <b>{step}</b> : <small>{step}</small>}
                    </span>
                  ))}
                </div>
              </>
            );

            return (
              <li className={`meme-request-card${reviewPath ? " is-clickable" : ""}`} key={item.id}>
                {reviewPath ? (
                  <Link className="meme-request-card-link" to={reviewPath}>
                    {cardContent}
                  </Link>
                ) : cardContent}
              </li>
            );
          })}
          {!currentItems.length ? <li className="seller-orders-empty">조회된 밈모지 요청 현황이 없습니다.</li> : null}
        </ul>
        <Pagination ariaLabel="커스텀 밈모지 요청 현황 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </section>
    </SiteLayout>
  );
}

function maskName(name: string) {
  if (!name) return "";
  if (name.length <= 2) return `${name[0]}*`;

  return `${name[0]}${"*".repeat(name.length - 2)}${name[name.length - 1]}`;
}

function maskPhone(phone: string) {
  return phone.replace(/(\d{3})-(\d{4})-(\d{4})/, "$1-****-$3");
}

function getStatusReviewPath(status: MemeEmojiStatus, id: string) {
  return statusReviewLinks[status]?.buildPath(id);
}

function getStatusSummaryPath(status: MemeEmojiStatus) {
  const link = statusReviewLinks[status];

  return link?.buildPath(link.sampleId);
}
