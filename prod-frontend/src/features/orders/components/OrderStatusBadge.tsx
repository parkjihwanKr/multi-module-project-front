import type { OrderStatus } from "../types/orderStatus";

const labels: Record<OrderStatus, string> = {
  PREPARE: "주문 준비",
  PAYMENT_PENDING: "결제 대기",
  PAID: "결제 완료",
  SHIPPING: "배송 중",
  COMPLETED: "배송 완료",
  REJECTED: "주문 거절",
  REFUNDING: "환불 진행",
  CANCELLED: "주문 취소",
  REFUNDED: "환불 완료",
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`order-status-badge is-${status.toLowerCase().replace("_", "-")}`}>{labels[status]}</span>;
}
