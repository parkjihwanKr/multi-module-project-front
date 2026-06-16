import { Link } from "react-router-dom";
import OrderStatusBadge from "../../orders/components/OrderStatusBadge";
import { myPageRecentOrders } from "../constants/myPage";

type MyPageRecentOrdersProps = {
  showAllOrders: boolean;
  onToggleShowAll: () => void;
};

export default function MyPageRecentOrders({ showAllOrders, onToggleShowAll }: MyPageRecentOrdersProps) {
  return (
    <section className="my-page-panel my-page-orders" aria-labelledby="recent-orders-title">
      <div className="my-page-section-title">
        <h2 id="recent-orders-title">최근 주문 내역</h2>
        <Link to="/orders/products">주문 내역 전체보기 &gt;</Link>
      </div>
      <div className="my-page-order-list">
        {myPageRecentOrders.slice(0, showAllOrders ? 6 : 3).map((order) => (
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
