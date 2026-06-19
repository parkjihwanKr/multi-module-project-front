export type OrderRankingItem = {
  id: string;
  title: string;
  imageLabel: string;
};

export type OrderItem = {
  id: string;
  title: string;
  option: string;
  quantity: number;
  orderedAt: string;
  imageLabel: string;
};

export type SellerOrderItem = OrderItem & {
  buyerName: string;
  buyerPhone: string;
  orderStatus: string;
};

export type SellerProductReview = {
  id: string;
  productTitle: string;
  reviewer: string;
  rating: number;
  summary: string;
  imageLabel: string;
};

export type SellerOrderAnalysis = {
  id: string;
  title: string;
  description: string;
  metric: string;
  imageLabel: string;
};
