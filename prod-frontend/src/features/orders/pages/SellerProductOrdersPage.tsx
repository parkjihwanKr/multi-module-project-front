import { useState } from "react";
import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryCancelledIcon from "../../../asset/icon/promotion/summary-cancelled.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import NotImplementedModal from "../../../components/NotImplementedModal";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { sellerOrderItems } from "../constants/mockOrders";

const statusSteps = ["결제 완료", "배송 준비", "배송 중", "배송 완료"];
const orderPageSize = 10;
const statusItems = [
  { icon: summaryAllIcon, label: "전체", value: 128 },
  { icon: summaryPaymentPendingIcon, label: "결제 완료", value: 98 },
  { icon: summaryScheduledIcon, label: "배송 준비", value: 12 },
  { icon: summaryActiveIcon, label: "배송 중", value: 18 },
  { icon: summaryEndedIcon, label: "배송 완료", value: 85 },
  { icon: summaryCancelledIcon, label: "취소/환불", value: 12 },
];

export default function SellerProductOrdersPage() {
  const [keyword, setKeyword] = useState("");
  const [submittedKeyword, setSubmittedKeyword] = useState("");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedMonth, setSelectedMonth] = useState("05");
  const [currentPage, setCurrentPage] = useState(1);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const yearOptions: CommerceSelectOption[] = Array.from(new Set(sellerOrderItems.map((item) => item.orderedAt.slice(0, 4))))
    .sort((a, b) => Number(b) - Number(a))
    .map((year) => ({ label: `${year}년`, value: year }));
  const monthOptions: CommerceSelectOption[] = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { label: `${Number(month)}월`, value: month };
  });
  const filteredItems = sellerOrderItems.filter((item) => {
    const matchesPeriod = item.orderedAt.startsWith(`${selectedYear}.${selectedMonth}`);
    const query = submittedKeyword.trim().toLowerCase();
    const matchesKeyword = !query || `${item.title} ${item.buyerName} ${item.buyerPhone} ${item.id}`.toLowerCase().includes(query);

    return matchesPeriod && matchesKeyword;
  });
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / orderPageSize));
  const currentItems = filteredItems.slice((currentPage - 1) * orderPageSize, currentPage * orderPageSize);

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
      <section className="seller-orders-dashboard" aria-labelledby="seller-product-orders-title">
        <header>
          <img src={shoppingCat} alt="" aria-hidden="true" />
          <div>
            <h1 id="seller-product-orders-title">나의 상품 주문 현황</h1>
            <p>고객의 주문 내역과 진행 상태를 확인하세요.</p>
          </div>
          <button type="button" onClick={() => setIsNotificationModalOpen(true)}>
            알림 설정
          </button>
        </header>
        <section className="seller-orders-status-summary">
          {statusItems.map((item, index) => (
            <article key={item.label}>
              <span className={index === 0 ? "is-active" : undefined}>
                <img src={item.icon} alt="" />
              </span>
              <strong>{item.label}</strong>
              <b>{item.value}건</b>
            </article>
          ))}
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
            <span className="sr-only">주문 검색</span>
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="주문자명 또는 주문번호 검색" />
          </label>
          <button className="seller-orders-search-button" type="submit">
            검색
          </button>
        </form>
        <ul className="seller-orders-list">
          {currentItems.map((item, index) => {
            const itemIndex = (currentPage - 1) * orderPageSize + index;
            const statusIndex = Math.max(0, statusSteps.indexOf(item.orderStatus));

            return (
              <li key={item.id}>
                <div className="seller-order-date">
                  <strong>{item.orderedAt}</strong>
                  <span>{itemIndex % 2 ? "11:15" : "14:30"}</span>
                  <small>{item.id}</small>
                </div>
                <div className="seller-order-buyer">
                  <strong>{maskName(item.buyerName)}</strong>
                  <span>{maskPhone(item.buyerPhone)}</span>
                </div>
                <div className="seller-order-product">
                  <span>{item.imageLabel}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.option}</small>
                  </div>
                </div>
                <div className="seller-order-price">
                  <strong>{(9900 + itemIndex * 7100).toLocaleString("ko-KR")}원</strong>
                  <span className={`is-status-${statusIndex}`}>{item.orderStatus}</span>
                </div>
                <div className={`seller-order-progress is-step-${statusIndex}`}>
                  {statusSteps.map((step, stepIndex) => (
                    <span key={step}>
                      <i />
                      {stepIndex === statusIndex ? <b>{step}</b> : <small>{step}</small>}
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
          {!currentItems.length ? <li className="seller-orders-empty">조회된 주문이 없습니다.</li> : null}
        </ul>
        <Pagination ariaLabel="판매 상품 주문 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        {isNotificationModalOpen ? <NotImplementedModal title="알림 설정" onClose={() => setIsNotificationModalOpen(false)} /> : null}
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
