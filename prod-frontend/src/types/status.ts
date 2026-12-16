// 백엔드 각 domain의 Status enum 코드와 동기화한다.
export const PROMOTION_STATUS_CODES = [
  "PAYMENT_PENDING", "DRAFT_SUBMITTED", "FINALS_PENDING", "FINALS_REQUESTER_PENDING",
  "REQUESTER_APPROVED", "FINALS_REQUESTER_REJECTED", "FINALS_ADMIN_REJECTED",
  "DRAFT_REJECTED", "COMING_SOON", "ACTIVE", "CANCELLED", "ENDED", "DELETED",
  "PAYMENT_COMPLETE", "IMAGE_SUBMITTED",
] as const;

export const PRODUCT_STATUS_CODES = [
  "ACTIVE", "ON_SALE", "SALE_ENDED", "SOLD_OUT", "REVIEW_PENDING", "REJECTED",
  "COMING_SOON", "DELETED",
] as const;

export const MEME_EMOJI_STATUS_CODES = [
  "REVIEW_PENDING", "DRAFT_ADMIN_APPROVED", "DRAFT_ILLUSTRATOR_APPROVED", "DRAFT_APPROVED",
  "FINAL_PENDING", "FINAL_SUBMIT", "FINAL_ADMIN_APPROVED", "FINAL_OWNER_APPROVED",
  "PAYMENT_PENDING", "PAYMENT_CONFIRMED", "ACTIVE", "COMING_SOON", "ON_SALE",
  "SALE_ENDED", "DELETED", "DRAFT_REJECTED", "FINAL_REJECTED",
] as const;

export const MEME_STATUS_CODES = ["REGISTERED", "ACTIVE", "CLOSED", "DELETED"] as const;
export const ORDER_STATUS_CODES = [
  "PREPARE", "PAYMENT_PENDING", "PAYMENT_CONFIRMING", "PAID", "FULFILLMENT_REQUESTED",
  "SHIPPING", "COMPLETED", "CONFIRMED", "REJECTED", "CANCELLED", "REFUNDING", "REFUNDED",
] as const;
export const PAYMENT_STATUS_CODES = [
  "PENDING", "AUTHORIZED", "SUCCEEDED", "PG_FAILED", "FAILED", "CANCELED", "REFUNDING", "REFUNDED",
] as const;
export const NOTIFICATION_STATUS_CODES = [
  "PENDING", "PROCESSING", "DELIVERED", "PARTIAL_FAILED", "FAILED", "CANCELLED",
] as const;
export const ENTITLEMENT_STATUS_CODES = ["REFUNDING", "REFUNDED", "OWNED", "REVOKED"] as const;
export const RESERVATION_STATUS_CODES = ["HELD", "CONSUMED", "RELEASED", "EXPIRED"] as const;
export const COMMERCE_CATALOG_STATUS_CODES = [
  "ACTIVE", "ON_SALE", "SALE_ENDED", "SOLD_OUT", "REVIEW_PENDING", "REGISTRATION_PENDING",
  "REJECTED", "COMING_SOON", "DELETED",
] as const;
export const IMAGE_REVIEW_STATUS_CODES = ["PENDING", "APPROVED", "REJECTED"] as const;
export const REFUND_STATUS_CODES = ["NONE", "REFUNDING", "PROCESSING", "SUCCEEDED", "FAILED"] as const;
export const POST_STATUS_CODES = ["DRAFT", "PUBLISHED", "HIDDEN"] as const;

export type PromotionStatus = (typeof PROMOTION_STATUS_CODES)[number];
export type ProductStatus = (typeof PRODUCT_STATUS_CODES)[number];
export type MemeEmojiStatus = (typeof MEME_EMOJI_STATUS_CODES)[number];
export type MemeStatus = (typeof MEME_STATUS_CODES)[number];
export type OrderStatus = (typeof ORDER_STATUS_CODES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUS_CODES)[number];
export type NotificationStatus = (typeof NOTIFICATION_STATUS_CODES)[number];
export type EntitlementStatus = (typeof ENTITLEMENT_STATUS_CODES)[number];
export type ReservationStatus = (typeof RESERVATION_STATUS_CODES)[number];
export type CommerceCatalogStatus = (typeof COMMERCE_CATALOG_STATUS_CODES)[number];
export type ImageReviewStatus = (typeof IMAGE_REVIEW_STATUS_CODES)[number];
export type RefundStatus = (typeof REFUND_STATUS_CODES)[number];
export type PostStatus = (typeof POST_STATUS_CODES)[number];
export type DomainStatus =
  | PromotionStatus | ProductStatus | MemeEmojiStatus | MemeStatus | OrderStatus | PaymentStatus
  | NotificationStatus | EntitlementStatus | ReservationStatus | CommerceCatalogStatus | ImageReviewStatus
  | RefundStatus | PostStatus;
