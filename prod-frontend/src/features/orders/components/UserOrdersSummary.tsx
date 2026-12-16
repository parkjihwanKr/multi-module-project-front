import summaryAllOrdersIcon from "../../../asset/icon/orders/summary-all-orders.svg";
import summaryOrderAmountIcon from "../../../asset/icon/orders/summary-order-amount.svg";
import summaryOrderConfirmedIcon from "../../../asset/icon/orders/summary-order-confirmed.svg";
import summaryOrderRequestedIcon from "../../../asset/icon/orders/summary-order-requested.svg";
import summaryRefundAmountIcon from "../../../asset/icon/orders/summary-refund-amount.svg";
import summaryRefundCountIcon from "../../../asset/icon/orders/summary-refund-count.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import CardSummary from "../../../components/CardSummary";
import type { MyOrderSummary } from "../api/getMyOrderSummaryPage";
import { statusLabels } from "../constants/orderDisplay";
import type { OrderStatus } from "../types/orderStatus";
import { formatOrderAmount, sumOrderAmounts } from "../utils/orderAmount";

type UserOrdersSummaryProps = {
  orders: MyOrderSummary[];
  activeStatus: OrderStatus | "";
  onStatusSelect: (status: OrderStatus | "") => void;
};

export default function UserOrdersSummary({ orders, activeStatus, onStatusSelect }: UserOrdersSummaryProps) {
  const counts = orders.reduce((result, order) => ({
    ...result,
    [order.orderStatus]: (result[order.orderStatus] ?? 0) + 1,
  }), {} as Partial<Record<OrderStatus, number>>);
  const totalOrderAmount = sumOrderAmounts(orders.map((order) => order.totalPrice));
  const refundedOrders = orders.filter((order) => order.orderStatus === "REFUNDING" || order.orderStatus === "REFUNDED");
  const totalRefundAmount = sumOrderAmounts(refundedOrders.map((order) => order.totalPrice));
  const statusItems = [
    { icon: summaryAllOrdersIcon, label: "전체 주문", value: `${orders.length}건`, className: "is-total", status: "" as const },
    { icon: summaryOrderAmountIcon, label: "전체 주문 금액", value: `${formatOrderAmount(totalOrderAmount)}원`, className: "is-cost" },
    { icon: summaryRefundCountIcon, label: "총 환불 건", value: `${refundedOrders.length}건`, className: "is-refunding" },
    { icon: summaryRefundAmountIcon, label: "총 환불 금액", value: `${formatOrderAmount(totalRefundAmount)}원`, className: "is-refunded" },
  ];
  const progressItems = [
    { icon: summaryOrderRequestedIcon, label: "주문 요청", value: `${counts.PREPARE ?? 0}건`, status: "PREPARE" as const },
    ...(["PAID", "SHIPPING", "COMPLETED"] as OrderStatus[]).map((status) => ({
      icon: status === "PAID" ? summaryPaymentPendingIcon : status === "SHIPPING" ? summaryScheduledIcon : summaryEndedIcon,
      label: statusLabels[status], value: `${counts[status] ?? 0}건`, status,
    })),
    { icon: summaryOrderConfirmedIcon, label: "주문 확정", value: `${counts.PAYMENT_PENDING ?? 0}건`, status: "PAYMENT_PENDING" as const },
  ];

  return <>
    <section className="seller-orders-status-summary user-orders-seller-summary user-orders-status-cards" aria-label="주문 상태 요약">
      {statusItems.map((item) => <CardSummary
        className={item.className}
        isActive={item.status !== undefined && activeStatus === item.status}
        key={item.label}
        onClick={item.status !== undefined ? () => onStatusSelect(item.status) : undefined}
        icon={item.icon}
        label={item.label}
        value={item.value}
      />)}
    </section>
    <section className="seller-orders-status-summary user-orders-seller-summary user-orders-progress-summary" aria-label="주문 진행 상태">
      {progressItems.map((item) => <CardSummary
        className={activeStatus === item.status ? "is-current" : undefined}
        isActive={activeStatus === item.status}
        key={item.label}
        onClick={() => onStatusSelect(item.status)}
        icon={item.icon}
        label={item.label}
        value={item.value}
      />)}
    </section>
  </>;
}
