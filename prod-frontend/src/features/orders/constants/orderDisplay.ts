import { getStatusPresentation } from "../../../constants/status";
import { ORDER_STATUS_CODES } from "../../../types/status";
import type { OrderStatus } from "../types/orderStatus";

export const statusLabels = Object.fromEntries(
  ORDER_STATUS_CODES.map((status) => [status, getOrderStatusLabel(status)]),
) as Record<OrderStatus, string>;

export function getOrderStatusLabel(status: OrderStatus, targetType?: string) {
  if (status === "CONFIRMED") return "구매확정";
  if (status === "COMPLETED" && (!targetType || targetType.toUpperCase() === "PRODUCT")) return "배송완료";
  return getStatusPresentation(status).label;
}

export function getItemTypeLabel(targetType: string) {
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

export function getOrderProductDetailPath(targetId: string, targetType: string) {
  const normalizedType = targetType.trim().toUpperCase().replaceAll("-", "_");
  if (normalizedType === "EMOJI") return `/emojis/${targetId}`;
  if (normalizedType === "MEME_EMOJI" || normalizedType === "MEMEEMOJI") return `/meme-emojis/${targetId}`;
  return `/products/${targetId}`;
}

export function formatOrderDateTime(value: string | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "medium" });
}
