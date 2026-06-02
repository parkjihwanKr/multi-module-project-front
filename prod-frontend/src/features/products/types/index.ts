export type ProductSummary = {
  id: string;
  title: string;
  tag: string;
  imageLabel: string;
  kind: "product" | "emoji" | "mememoji";
};

export type ProductPageMode = "all" | "product" | "emoji" | "mememoji";

export type PaymentProvider = "TOSS" | "NAVER" | "KAKAOPAY";
