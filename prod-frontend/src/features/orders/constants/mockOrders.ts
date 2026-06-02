import type { OrderItem, SellerOrderAnalysis, SellerOrderItem, SellerProductReview } from "../types";

export const orderItems: OrderItem[] = [
  {
    id: "order-20260528-001",
    title: "데일리 후드",
    option: "XL / 크림",
    quantity: 1,
    orderedAt: "2026.05.28",
    imageLabel: "HOOD",
  },
  {
    id: "order-20260524-002",
    title: "밈 머그컵",
    option: "오렌지",
    quantity: 2,
    orderedAt: "2026.05.24",
    imageLabel: "MUG",
  },
  {
    id: "order-20260520-003",
    title: "스티커 팩",
    option: "12종 세트",
    quantity: 3,
    orderedAt: "2026.05.20",
    imageLabel: "STKR",
  },
  {
    id: "order-20260516-004",
    title: "무드 램프",
    option: "웜 라이트",
    quantity: 1,
    orderedAt: "2026.05.16",
    imageLabel: "LAMP",
  },
];

export const sellerOrderItems: SellerOrderItem[] = [
  {
    id: "seller-order-001",
    title: "출근 밈모지 키링",
    option: "브라운 / 기본 포장",
    quantity: 2,
    orderedAt: "2026.05.29",
    imageLabel: "KEY",
    buyerName: "김민지",
    orderStatus: "배송 준비",
  },
  {
    id: "seller-order-002",
    title: "퇴근 기원 스티커",
    option: "10종 세트",
    quantity: 1,
    orderedAt: "2026.05.27",
    imageLabel: "TAG",
    buyerName: "박도윤",
    orderStatus: "결제 완료",
  },
  {
    id: "seller-order-003",
    title: "주말 밈 머그컵",
    option: "화이트",
    quantity: 3,
    orderedAt: "2026.05.25",
    imageLabel: "CUP",
    buyerName: "이서연",
    orderStatus: "배송 완료",
  },
];

export const sellerProductReviews: SellerProductReview[] = [
  {
    id: "review-001",
    productTitle: "출근 밈모지 키링",
    reviewer: "김민지",
    rating: 5,
    summary: "가방에 달아두니 생각보다 귀엽고 선물용으로도 좋아요.",
    imageLabel: "5.0",
  },
  {
    id: "review-002",
    productTitle: "퇴근 기원 스티커",
    reviewer: "박도윤",
    rating: 4,
    summary: "노트북에 붙였는데 문구가 재밌어서 자주 보게 됩니다.",
    imageLabel: "4.0",
  },
  {
    id: "review-003",
    productTitle: "주말 밈 머그컵",
    reviewer: "이서연",
    rating: 5,
    summary: "프린팅이 선명하고 포장이 안정적이었습니다.",
    imageLabel: "5.0",
  },
];

export const sellerOrderAnalyses: SellerOrderAnalysis[] = [
  {
    id: "analysis-001",
    title: "주문 피크",
    description: "최근 7일 기준 금요일 오후 주문 비중이 가장 높습니다.",
    metric: "38%",
    imageLabel: "AI",
  },
  {
    id: "analysis-002",
    title: "리뷰 키워드",
    description: "구매자는 귀여움, 선물, 포장 안정성을 자주 언급했습니다.",
    metric: "3 keywords",
    imageLabel: "TAG",
  },
  {
    id: "analysis-003",
    title: "재구매 후보",
    description: "키링과 스티커 구매자의 세트 상품 제안 반응이 좋을 가능성이 큽니다.",
    metric: "높음",
    imageLabel: "UP",
  },
];
