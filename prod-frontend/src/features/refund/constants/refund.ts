import type { CommerceSelectOption } from "../../../components/CommerceSelect";

export const refundReasonOptions: CommerceSelectOption[] = [
  { label: "단순 변심", value: "CHANGE_MIND" },
  { label: "상품 문제", value: "PRODUCT_ISSUE" },
  { label: "배송 문제", value: "DELIVERY_ISSUE" },
];
