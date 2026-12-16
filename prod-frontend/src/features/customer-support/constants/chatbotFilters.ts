import type { CommerceSelectOption } from "../../../components/CommerceSelect";

export type ChatbotSaleStatus = "" | "ON_SALE" | "COMING_SOON";
export const chatbotSaleStatusOptions: CommerceSelectOption<ChatbotSaleStatus>[] = [
  { label: "전체", value: "" },
  { label: "판매 중", value: "ON_SALE" },
  { label: "판매 예정", value: "COMING_SOON" },
];
