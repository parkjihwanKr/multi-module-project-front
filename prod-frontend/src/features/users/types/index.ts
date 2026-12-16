import type { UserRole } from "./role";

export type UserGender = "MALE" | "FEMALE" | "OTHER";

export type MyInfo = {
  id?: string;
  name: string;
  nickname: string;
  phoneNumber: string;
  address: string;
  email: string;
  gender?: UserGender;
  role?: UserRole;
};

export type PatchMyInfoRequest = {
  gender: UserGender;
  nickname: string;
  phoneNumber: string;
  address: string;
};

export type PatchMyInfoResponse = MyInfo & {
  gender: UserGender;
};

export type PatchRoleFileMeta = {
  key: string;
  contentType: string;
  size: number;
};

export type PatchRoleRequest = {
  role: UserRole;
  message: string;
  fileMetas: PatchRoleFileMeta[];
};

export type PatchRoleResponse = {
  sub?: string;
  role?: UserRole;
  message?: string;
};

export type CheckNicknameResponse = {
  nickname: string;
  available: boolean;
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
