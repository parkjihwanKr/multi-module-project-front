import { Link } from "react-router-dom";
import OrderStatusBadge from "../../orders/components/OrderStatusBadge";
import { myPageRecentOrders } from "../constants/myPage";
import type { OrderStatus } from "../../orders/types/orderStatus";
import type { MyPageOrderHistory } from "../types";

type MyPageRecentOrdersProps = {
  showAllOrders: boolean;
  onToggleShowAll: () => void;
  histories?: MyPageOrderHistory[];
};

export default function MyPageRecentOrders({ histories, showAllOrders, onToggleShowAll }: MyPageRecentOrdersProps) {
  const orders = histories?.map((history, index) => {
    const fallback = myPageRecentOrders[index % myPageRecentOrders.length];

    return {
      icon: history.itemCoverImageKey || fallback.icon,
      title: history.itemName || fallback.title,
      date: formatDate(history.createdAt) || fallback.date,
      orderId: history.id || fallback.orderId,
      status: isOrderStatus(history.status) ? history.status : fallback.status,
      price: formatPrice(history.totalPrice) || fallback.price,
    };
  }) ?? myPageRecentOrders;

  return (
    <section className="my-page-panel my-page-orders" aria-labelledby="recent-orders-title">
      <div className="my-page-section-title">
        <h2 id="recent-orders-title">최근 주문 내역</h2>
        <Link to="/orders/products">주문 내역 전체보기 &gt;</Link>
      </div>
      <div className="my-page-order-list">
        {orders.slice(0, showAllOrders ? 6 : 3).map((order) => (
          <article key={order.orderId}>
            <span className="my-page-order-thumb" aria-hidden="true">
              {order.icon}
            </span>
            <div>
              <strong>{order.title}</strong>
              <small>
                {order.date} · 주문번호 {order.orderId}
              </small>
            </div>
            <OrderStatusBadge status={order.status} />
            <b>{order.price}</b>
            <span aria-hidden="true">&gt;</span>
          </article>
        ))}
      </div>
      <button className="my-page-more-link" type="button" onClick={onToggleShowAll}>
        {showAllOrders ? "접기" : "더보기"}
      </button>
    </section>
  );
}

function isOrderStatus(status: string): status is OrderStatus {
  return ["PREPARE", "PAYMENT_PENDING", "PAID", "SHIPPING", "COMPLETED", "REJECTED", "REFUNDING", "CANCELLED", "REFUNDED"].includes(status);
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("ko-KR").replace(/\s/g, "");
}

function formatPrice(value: string | number): string {
  const price = typeof value === "number" ? value : Number(value);
  return Number.isFinite(price) ? `${price.toLocaleString("ko-KR")}원` : "";
}
