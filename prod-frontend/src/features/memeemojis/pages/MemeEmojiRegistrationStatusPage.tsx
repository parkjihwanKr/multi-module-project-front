import { useState } from "react";
import checkIcon from "../../../asset/icon/common/check.svg";
import searchIcon from "../../../asset/icon/common/search.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryReviewIcon from "../../../asset/icon/promotion/summary-review.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import registeredCalendarIcon from "../../../asset/icon/products/registered-calendar.svg";
import sellerUserIcon from "../../../asset/icon/products/seller-user.svg";
import mascotCat from "../../../asset/mascots/mascot-cat-01.png";
import CommerceActionButton from "../../../components/CommerceActionButton";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import { memeEmojiReviewItems, memeEmojiStatusSteps } from "../data/memeEmojiReviewItems";

const statusSteps = memeEmojiStatusSteps;
const pageSize = 1;
const statusBaseItems = [
  { icon: summaryAllIcon, label: "초안 등록", status: "초안 등록" },
  { icon: summaryRequestedIcon, label: "초안 검토", status: "초안 검토" },
  { icon: summaryReviewIcon, label: "초안 승인", status: "초안 승인" },
  { icon: checkIcon, label: "최종안 제출", status: "최종안 제출"},
  { icon: summaryScheduledIcon, label: "등록자 승인", status: "등록자 승인" },
  { icon: summaryPaymentPendingIcon, label: "결제 완료", status: "결제 완료" },
  { icon: summaryEndedIcon, label: "최종안 승인", status: "최종안 승인" },
];

const registrationItems = memeEmojiReviewItems;

export default function MemeEmojiRegistrationStatusPage() {
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("06");
  const [currentPage, setCurrentPage] = useState(1);
  const yearOptions: CommerceSelectOption[] = Array.from(new Set(registrationItems.map((item) => item.createdAt.slice(0, 4))))
    .sort((a, b) => Number(b) - Number(a))
    .map((year) => ({ label: `${year}년`, value: year }));
  const monthOptions: CommerceSelectOption[] = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { label: `${Number(month)}월`, value: month };
  });
  const filteredItems = registrationItems.filter((item) => {
    const matchesPeriod = item.createdAt.startsWith(`${selectedYear}.${selectedMonth}`);
    const query = submittedKeyword.trim().toLowerCase();
    const matchesKeyword = !query || `${item.title} ${item.creatorName} ${item.creatorPhone} ${item.id}`.toLowerCase().includes(query);

    return matchesPeriod && matchesKeyword;
  });
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const currentItem = currentItems[0];
  const currentItemIndex = currentItem ? (currentPage - 1) * pageSize : 0;
  const currentStatusIndex = currentItem ? Math.max(0, statusSteps.indexOf(currentItem.status)) : 0;
  const statusItems = statusBaseItems.map((item) => ({
    ...item,
    value: registrationItems.filter((registration) => registration.status === item.status).length,
  }));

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
      <section className="meme-registration-page" aria-labelledby="meme-registration-status-title">
        <header className="promotion-results-hero meme-registration-hero">
          <img src={mascotCat} alt="" aria-hidden="true" />
          <div>
            <h1 id="meme-registration-status-title">나의 밈모지 등록 현황</h1>
            <p>등록 요청된 밈모지의 검토와 승인 단계를 확인하세요.</p>
          </div>
          <CommerceActionButton variant="primary" to="/meme-emojis/new">
            등록하기
          </CommerceActionButton>
        </header>
        <form
          className="seller-orders-toolbar meme-registration-toolbar"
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
          <label className="meme-registration-search">
            <span className="sr-only">밈모지 등록 검색</span>
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="등록자명 또는 등록번호 검색" />
          </label>
          <CommerceActionButton className="seller-orders-search-button" type="submit" variant="primary">
            <img src={searchIcon} alt="" aria-hidden="true" />
            <span className="sr-only">검색</span>
          </CommerceActionButton>
        </form>

        <section className="seller-orders-status-summary meme-registration-steps" aria-label="밈모지 등록 단계">
          {statusItems.map((item, index) => (
            <article className={index === currentStatusIndex ? "is-current" : undefined} key={item.label}>
              <span className={index === currentStatusIndex ? "is-active" : undefined}>
                <img src={item.icon} alt="" />
              </span>
              <strong>{item.label}</strong>
              <b>{index === currentStatusIndex ? "현재" : `${item.value}건`}</b>
            </article>
          ))}
        </section>

        {currentItem ? (
          <section className="meme-registration-detail" aria-label="선택된 밈모지 등록 정보">
            <article className="meme-registration-info-card">
              <span><img src={registeredCalendarIcon} alt="" aria-hidden="true" /></span>
              <p>등록 일시</p>
              <strong>{currentItem.createdAt.replaceAll(".", ".")}</strong>
              <em>{currentItemIndex % 2 ? "11:20" : "15:40"}</em>
              <hr />
              <p>등록번호</p>
              <small>{currentItem.id}</small>
            </article>

            <article className="meme-registration-info-card">
              <span><img src={sellerUserIcon} alt="" aria-hidden="true" /></span>
              <p>신청자</p>
              <strong>{maskName(currentItem.creatorName)}</strong>
              <em>{maskPhone(currentItem.creatorPhone)}</em>
            </article>

            <article className="meme-registration-resource-card">
              <img src={mascotCat} alt="" />
              <div>
                <p>밈모지</p>
                <strong>{currentItem.title}</strong>
                <em>기준 이모지: {currentItem.baseEmoji}</em>
                <button type="button"><span aria-hidden="true">⊙</span> 미리보기</button>
              </div>
            </article>

            <article className="meme-registration-info-card">
              <img src={summaryPaymentPendingIcon} alt="" aria-hidden="true" />
              <p>결제 금액</p>
              <strong>{(5900 + currentItemIndex * 1200).toLocaleString("ko-KR")}원</strong>
              <b><i aria-hidden="true" />{currentItem.status}</b>
            </article>
          </section>
        ) : (
          <p className="meme-registration-empty">조회된 밈모지 등록 현황이 없습니다.</p>
        )}

        <Pagination ariaLabel="커스텀 밈모지 등록 현황 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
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
