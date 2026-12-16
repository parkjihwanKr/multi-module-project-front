import { useState } from "react";
import { Link } from "react-router-dom";
import shoppingCat from "../../../asset/logo/shopping-cat.png";
import NotImplementedModal from "../../../components/NotImplementedModal";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import SellerProductOrdersList from "../components/SellerProductOrdersList";
import SellerProductOrdersStatusSummary from "../components/SellerProductOrdersStatusSummary";
import SellerProductOrdersToolbar from "../components/SellerProductOrdersToolbar";
import { useSellerProductOrders } from "../hooks/useSellerProductOrders";

export default function ProductSellerOrdersPage() {
  const orders = useSellerProductOrders();
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

  return <SiteLayout><section className="seller-orders-dashboard" aria-labelledby="seller-product-orders-title">
    <header>
      <img src={shoppingCat} alt="" aria-hidden="true" />
      <div><h1 id="seller-product-orders-title">나의 상품 주문 현황</h1><p>고객의 주문 내역과 진행 상태를 확인하세요.</p></div>
      <Link to="/orders/seller/settlements">판매 정산</Link>
      <button type="button" onClick={() => setIsNotificationModalOpen(true)}>알림 설정</button>
    </header>
    <SellerProductOrdersStatusSummary orders={orders.orders} />
    <SellerProductOrdersToolbar
      keyword={orders.keyword}
      monthOptions={orders.monthOptions}
      selectedMonth={orders.selectedMonth}
      selectedYear={orders.selectedYear}
      yearOptions={orders.yearOptions}
      onKeywordChange={orders.setKeyword}
      onMonthChange={orders.setSelectedMonth}
      onSubmit={orders.submitSearch}
      onYearChange={orders.setSelectedYear}
    />
    {orders.isLoading ? <p className="seller-orders-empty" role="status">상품 주문 목록을 불러오는 중입니다.</p> : null}
    {orders.message ? <p className="seller-orders-empty" role="alert">{orders.message}</p> : null}
    {!orders.isLoading && !orders.message ? <SellerProductOrdersList orders={orders.currentItems} /> : null}
    {!orders.isLoading && !orders.message ? <Pagination ariaLabel="판매 상품 주문 페이지 이동" currentPage={orders.currentPage} totalPages={orders.totalPages} onPageChange={orders.setCurrentPage} /> : null}
    {isNotificationModalOpen ? <NotImplementedModal title="알림 설정" onClose={() => setIsNotificationModalOpen(false)} /> : null}
  </section></SiteLayout>;
}
