import type { MyItemOrderSummary } from "../api/getMyItemOrderSummaryPage";
import { sellerProductOrderStatusItems } from "../constants/sellerProductOrders";

export default function SellerProductOrdersStatusSummary({ orders }: { orders: MyItemOrderSummary[] }) {
  return <section className="seller-orders-status-summary" aria-label="상품 주문 상태 요약">
    {sellerProductOrderStatusItems.map((item, index) => <article key={item.label}>
      <span className={index === 0 ? "is-active" : undefined}><img src={item.icon} alt="" /></span>
      <strong>{item.label}</strong>
      <b>{item.statuses ? `${orders.filter((order) => item.statuses?.includes(order.orderStatus) ?? false).length}건` : `${orders.length}건`}</b>
    </article>)}
  </section>;
}
