import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import searchIcon from "../../../asset/icon/common/search.svg";
import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryRequestedIcon from "../../../asset/icon/promotion/summary-requested.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import Pagination from "../../../components/Pagination";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import { getMyOrderSummaryPage, type MyOrderSummary } from "../api/getMyOrderSummaryPage";
import OrderStatusBadge from "../components/OrderStatusBadge";
import type { OrderStatus } from "../types/orderStatus";

const ORDER_ITEMS_PER_PAGE = 20;
const visibleSummaryStatuses: OrderStatus[] = ["PAID", "SHIPPING", "COMPLETED", "REFUNDING", "REFUNDED"];
const statusLabels: Record<OrderStatus, string> = {
  PREPARE: "주문 준비",
  PAYMENT_PENDING: "결제 대기",
  PAID: "결제 완료",
  SHIPPING: "배송 중",
  COMPLETED: "배송 완료",
  REJECTED: "거절",
  REFUNDING: "환불 중",
  CANCELLED: "취소",
  REFUNDED: "환불 완료",
};
const statusOptions: CommerceSelectOption[] = [
  { label: "전체 주문 상태", value: "" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ label, value })),
];

export default function UserProductOrdersPage() {
  const { authStatus, authorize } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [orders, setOrders] = useState<MyOrderSummary[]>([]);
  const [cursorByPage, setCursorByPage] = useState<Record<number, string | null>>({ 1: null });
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const currentCursor = cursorByPage[currentPage];

  useEffect(() => {
    setCurrentPage(1);
    setCursorByPage({ 1: null });
  }, [status]);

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
  const totalAmount = orders.reduce((total, order) => total + Number(order.totalPrice || 0), 0);
  const statusSummaryItems = useMemo(() => {
    const counts = orders.reduce((result, order) => ({ ...result, [order.orderStatus]: (result[order.orderStatus] ?? 0) + 1 }), {} as Partial<Record<OrderStatus, number>>);
    return [
      { icon: summaryAllIcon, label: "전체 주문", value: `${orders.length}건`, className: "is-total" },
      ...visibleSummaryStatuses.map((itemStatus) => ({
        icon: itemStatus === "PAID" ? summaryPaymentPendingIcon : itemStatus === "SHIPPING" ? summaryScheduledIcon : itemStatus === "COMPLETED" ? summaryEndedIcon : itemStatus === "REFUNDING" ? summaryRequestedIcon : summaryActiveIcon,
        label: statusLabels[itemStatus], value: `${counts[itemStatus] ?? 0}건`, className: `is-${itemStatus.toLowerCase().replace("_", "-")}`,
      })),
      { icon: summaryActiveIcon, label: "조회 금액", value: `${totalAmount.toLocaleString("ko-KR")}원`, className: "is-cost" },
    ];
  }, [orders, totalAmount]);
  const totalPages = currentPage + (hasMore ? 1 : 0);

  return (
    <SiteLayout>
      <section className="user-orders-page" aria-labelledby="user-product-orders-title">
        <h1 id="user-product-orders-title">내 구매 상품</h1>
        <div className="user-orders-filters">
          <CommerceSelect ariaLabel="주문 상태" options={statusOptions} value={status} onChange={(value) => setStatus(value as OrderStatus | "")} />
          <label className="user-orders-search"><span className="sr-only">상품 또는 주문번호 검색</span><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="상품 ID 또는 주문번호를 검색하세요" /><img src={searchIcon} alt="" aria-hidden="true" /></label>
        </div>
        <section className="seller-orders-status-summary user-orders-seller-summary" aria-label="주문 상태 요약">
          {statusSummaryItems.map((item, index) => <article className={item.className} key={item.label}><span className={index === 0 ? "is-active" : undefined}><img src={item.icon} alt="" aria-hidden="true" /></span><strong>{item.label}</strong><b>{item.value}</b></article>)}
        </section>
        {isLoading ? <p className="product-detail-empty">주문 목록을 불러오고 있습니다.</p> : null}
        {message ? <p className="product-detail-empty" role="status">{message}</p> : null}
        {!isLoading && !message && visibleOrders.length === 0 ? <p className="product-detail-empty">조회된 주문이 없습니다.</p> : null}
        <ul className="user-orders-grid">
          {visibleOrders.map((order) => <li key={order.id}>
            <div className="user-order-product">
              <div className="user-order-thumb" aria-hidden="true">{order.itemCoverImageKey ?? order.targetType}</div>
              <div className="user-order-product-details">
                <OrderStatusBadge status={order.orderStatus} />
                <h2><Link to={`/products/${order.targetId}`}>{order.itemName ?? order.targetId}</Link></h2>
                <div className="user-order-detail-row"><span><b>상품 유형 :</b> {getItemTypeLabel(order.targetType)}</span><p>판매자 : {order.itemOwnerNickname ?? "-"}</p></div>
                <strong>{Number(order.totalPrice || 0).toLocaleString("ko-KR")}원</strong>
                <small>수량 {order.quantity}개</small>
              </div>
            </div>
            <div className="user-order-actions"><span>주문일 {formatDate(order.createdAt)}</span><span>주문 번호 {order.id}</span></div>
          </li>)}
        </ul>
        <Pagination ariaLabel="구매 상품 페이지 이동" currentPage={currentPage} totalPages={totalPages} onPageChange={(page) => setCurrentPage(page)} />
      </section>
    </SiteLayout>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("ko-KR");
}

function getItemTypeLabel(targetType: string) {
  const labels: Record<string, string> = {
    PRODUCT: "상품",
    Product: "상품",
    EMOJI: "이모지",
    Emoji: "이모지",
    MEME_EMOJI: "밈 이모지",
    MEMEEMOJI: "밈 이모지",
    MemeEmoji: "밈 이모지",
  };
  return labels[targetType] ?? targetType;
}
