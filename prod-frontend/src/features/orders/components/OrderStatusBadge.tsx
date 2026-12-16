import { getStatusPresentation } from "../../../constants/status";
import { getOrderStatusLabel } from "../constants/orderDisplay";
import type { OrderStatus } from "../types/orderStatus";

export default function OrderStatusBadge({ status, targetType }: { status: OrderStatus; targetType?: string }) {
  const presentation = getStatusPresentation(status);
  return <span className={`order-status-badge status-badge--tone-${presentation.tone} is-${status.toLowerCase().replace("_", "-")}`}>{getOrderStatusLabel(status, targetType)}</span>;
}
