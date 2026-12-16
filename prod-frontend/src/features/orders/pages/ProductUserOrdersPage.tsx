import { useEffect, useMemo, useState } from "react";
import searchIcon from "../../../asset/icon/common/search.svg";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMyOrderSummaryPage, type MyOrderSummary } from "../api/getMyOrderSummaryPage";
import UserProductOrderCard from "../components/UserProductOrderCard";
import UserOrdersSummary from "../components/UserOrdersSummary";
import OrderDetailModal from "../components/OrderDetailModal";
import OrderCompleteConfirmModal from "../components/OrderCompleteConfirmModal";
import OrderDeleteConfirmModal from "../components/OrderDeleteConfirmModal";
import { statusLabels } from "../constants/orderDisplay";
import type { OrderStatus } from "../types/orderStatus";

const ORDER_ITEMS_PER_PAGE = 20;
const statusOptions: CommerceSelectOption[] = [
  { label: "전체 주문 상태", value: "" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ label, value })),
];

export default function ProductUserOrdersPage() {
  const { authStatus, authorize } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [orders, setOrders] = useState<MyOrderSummary[]>([]);
  const [summaryOrders, setSummaryOrders] = useState<MyOrderSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [openOrderMenuId, setOpenOrderMenuId] = useState<string | null>(null);
  const [detailOrderId, setDetailOrderId] = useState<string | null>(null);
  const [orderToComplete, setOrderToComplete] = useState<MyOrderSummary | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<MyOrderSummary | null>(null);
  const currentCursor = cursorByPage[currentPage];

  useEffect(() => {
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  }, [status]);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setSummaryOrders([]);
      return;
    }

    void authorize((accessToken) => getMyOrderSummaryPage(accessToken, {
      size: 100,
    }))
      .then((page) => setSummaryOrders(page.items))
      .catch(() => setSummaryOrders([]));
  }, [authStatus, authorize]);

  useEffect(() => {
    if (authStatus !== "authenticated") {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    if (currentCursor === undefined) return;
    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getMyOrderSummaryPage(accessToken, { cursor: currentCursor, size: ORDER_ITEMS_PER_PAGE, status }))
      .then((page) => {
        setOrders(page.items);
        setHasMore(page.hasMore);
        if (page.nextCursor) setCursorByPage((current) => ({ ...current, [currentPage + 1]: page.nextCursor }));
      })
      .catch(() => {
        setOrders([]);
        setMessage("주문 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, currentCursor, currentPage, status]);

  const visibleOrders = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) return orders;
    return orders.filter((order) => [order.itemName, order.itemOwnerNickname, order.id].some((value) => value?.toLowerCase().includes(normalizedKeyword)));
  }, [keyword, orders]);
  const totalPages = currentPage + (hasMore ? 1 : 0);

  return (
    <SiteLayout>
      <section className="user-orders-page" aria-labelledby="user-product-orders-title">
        <h1 id="user-product-orders-title">내 구매 상품</h1>
        <div className="user-orders-filters">
          <CommerceSelect ariaLabel="주문 상태" options={statusOptions} value={status} onChange={(value) => setStatus(value as OrderStatus | "")} />
          <label className="user-orders-search"><span className="sr-only">상품 또는 주문번호 검색</span><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="상품 ID 또는 주문번호를 검색하세요" /><img src={searchIcon} alt="" aria-hidden="true" /></label>
        </div>
        <UserOrdersSummary orders={summaryOrders} activeStatus={status} onStatusSelect={setStatus} />
        {isLoading ? <p className="product-detail-empty">주문 목록을 불러오고 있습니다.</p> : null}
        {message ? <p className="product-detail-empty" role="status">{message}</p> : null}
        {!isLoading && !message && visibleOrders.length === 0 ? <p className="product-detail-empty">조회된 주문이 없습니다.</p> : null}
        <ul className="user-orders-grid">
          {visibleOrders.map((order) => <li key={order.id}><UserProductOrderCard order={order} menuOpen={openOrderMenuId === order.id} onMenuToggle={() => setOpenOrderMenuId((current) => current === order.id ? null : order.id)} onMenuClose={() => setOpenOrderMenuId(null)} onOrderDetail={setDetailOrderId} onOrderComplete={setOrderToComplete} onOrderDelete={setOrderToDelete} /></li>)}
        </ul>
        <Pagination ariaLabel="구매 상품 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => setCurrentPage(page)} />
      </section>
      {detailOrderId ? <OrderDetailModal orderId={detailOrderId} onClose={() => setDetailOrderId(null)} /> : null}
      {orderToComplete ? <OrderCompleteConfirmModal orderId={orderToComplete.id} itemName={orderToComplete.itemName ?? orderToComplete.targetId} onClose={() => setOrderToComplete(null)} onCompleted={() => setOrders((current) => current.map((order) => order.id === orderToComplete.id ? { ...order, orderStatus: "CONFIRMED" } : order))} /> : null}
      {orderToDelete ? <OrderDeleteConfirmModal orderId={orderToDelete.id} itemName={orderToDelete.itemName ?? orderToDelete.targetId} onClose={() => setOrderToDelete(null)} onDeleted={() => { setOrders((current) => current.filter((order) => order.id !== orderToDelete.id)); setSummaryOrders((current) => current.filter((order) => order.id !== orderToDelete.id)); }} /> : null}
    </SiteLayout>
  );
}
