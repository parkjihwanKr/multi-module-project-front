import type { UserRole } from "./role";

export type MyInfo = {
  name: string;
  nickname: string;
  phoneNumber: string;
  address: string;
  email: string;
  role?: UserRole;
};

export type MyPageOrderHistory = {
  id: string;
  orderedSub: string;
  orderType: string;
  targetId: string;
  itemName: string;
  itemCoverImageKey?: string | null;
  status: string;
  totalPrice: string | number;
  quantity: number;
  createdAt: string;
  paidAt?: string | null;
  updatedAt: string;
};

export type MyPageOrderSummaryHistory = {
  totalCount: number;
  prepareCount: number;
  paymentPendingCount: number;
  paidCount: number;
  shippingCount: number;
  completedCount: number;
  rejectedCount: number;
  refundingCount: number;
  cancelledCount: number;
  refundedCount: number;
  deletedCount: number;
  updatedAt: string;
  histories: MyPageOrderHistory[];
};

export type MyPageResponse = MyInfo & {
  sub: string;
  role: UserRole;
  orderSummaryHistorySnapshot: MyPageOrderSummaryHistory;
  myCartTotalCount: number;
  myProductTotalCount: number;
  myPromotionTotalCount: number;
  myEmojiTotalCount: number;
  myMemeEmojiTotalCount: number;
};
