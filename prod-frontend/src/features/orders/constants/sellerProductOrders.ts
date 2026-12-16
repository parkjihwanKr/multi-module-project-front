import summaryActiveIcon from "../../../asset/icon/promotion/summary-active.svg";
import summaryAllIcon from "../../../asset/icon/promotion/summary-all.svg";
import summaryCancelledIcon from "../../../asset/icon/promotion/summary-cancelled.svg";
import summaryEndedIcon from "../../../asset/icon/promotion/summary-ended.svg";
import summaryPaymentPendingIcon from "../../../asset/icon/promotion/summary-payment-pending.svg";
import summaryScheduledIcon from "../../../asset/icon/promotion/summary-scheduled.svg";
import type { OrderStatus } from "../types/orderStatus";

export const SELLER_PRODUCT_ORDER_PAGE_SIZE = 10;
export const sellerProductOrderStatusSteps = ["결제 완료", "배송 준비", "배송 중", "배송 완료"];
export const sellerProductOrderStatusItems: Array<{ icon: string; label: string; statuses: readonly OrderStatus[] | null }> = [
  { icon: summaryAllIcon, label: "전체", statuses: null },
  { icon: summaryPaymentPendingIcon, label: "결제 완료", statuses: ["PAID"] },
  { icon: summaryScheduledIcon, label: "배송 준비", statuses: ["PREPARE"] },
  { icon: summaryActiveIcon, label: "배송 중", statuses: ["SHIPPING"] },
  { icon: summaryEndedIcon, label: "배송 완료", statuses: ["COMPLETED"] },
  { icon: summaryCancelledIcon, label: "취소/환불", statuses: ["CANCELLED", "REFUNDING", "REFUNDED"] },
];
