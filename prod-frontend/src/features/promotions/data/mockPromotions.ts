import type { PromotionBanner } from "../types";

export const promotionBanners: PromotionBanner[] = [
  {
    id: "promotion-create",
    title: "프로모션",
    description: "프로모션을 등록해보세요!",
    href: "/promotions/new",
    variant: "primary",
  },
  {
    id: "mememoji-create",
    title: "밈모지",
    description: "밈과 이모지가 결합된 밈모지를 등록해보세요!",
    href: "/memojis/new",
    variant: "secondary",
  },
];
